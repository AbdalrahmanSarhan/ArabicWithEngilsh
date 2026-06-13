// PayPal Web Integration
//
// <BEGIN_EXACT_CODE>
import paypalSdk from "@paypal/paypal-server-sdk";
const { Client, Environment, LogLevel, OAuthAuthorizationController, OrdersController } = paypalSdk as any;
import { Request, Response } from "express";

/* PayPal Controllers Setup */

const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET } = process.env;

if (!PAYPAL_CLIENT_ID) {
  throw new Error("Missing PAYPAL_CLIENT_ID");
}
if (!PAYPAL_CLIENT_SECRET) {
  throw new Error("Missing PAYPAL_CLIENT_SECRET");
}

const isPayPalLive = process.env.PAYPAL_MODE === "live";

const client = new Client({
  clientCredentialsAuthCredentials: {
    oAuthClientId: PAYPAL_CLIENT_ID,
    oAuthClientSecret: PAYPAL_CLIENT_SECRET,
  },
  timeout: 0,
  environment: isPayPalLive ? Environment.Production : Environment.Sandbox,
  logging: process.env.NODE_ENV === "production"
    ? { logLevel: LogLevel.Error, logRequest: { logBody: false }, logResponse: { logHeaders: false } }
    : { logLevel: LogLevel.Info, logRequest: { logBody: true }, logResponse: { logHeaders: false } },
});
const ordersController = new OrdersController(client);
const oAuthAuthorizationController = new OAuthAuthorizationController(client);

/* Token generation helpers */

export async function getClientToken() {
  const auth = Buffer.from(
    `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`,
  ).toString("base64");

  const baseUrl = isPayPalLive
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

  const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Accept": "application/json",
      "Accept-Language": "en_US",
    },
    body: new URLSearchParams({
      "grant_type": "client_credentials",
      "response_type": "client_token",
      "intent": "sdk_init",
    }).toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`PayPal token request failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();

  if (data.client_token) {
    return data.client_token;
  }

  if (data.access_token && data.access_token.startsWith("eyJ")) {
    return data.access_token;
  }

  console.error("PayPal response missing client_token. Available fields:", Object.keys(data));
  throw new Error("PayPal response did not include client_token. Verify credentials support client token generation.");
}

/*  Process transactions */

export async function createPaypalOrder(req: Request, res: Response) {
  try {
    const { amount, currency, intent } = req.body;

    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return res
        .status(400)
        .json({
          error: "Invalid amount. Amount must be a positive number.",
        });
    }

    if (!currency) {
      return res
        .status(400)
        .json({ error: "Invalid currency. Currency is required." });
    }

    if (!intent) {
      return res
        .status(400)
        .json({ error: "Invalid intent. Intent is required." });
    }

    const collect = {
      body: {
        intent: intent,
        purchaseUnits: [
          {
            amount: {
              currencyCode: currency,
              value: amount,
            },
          },
        ],
      },
      prefer: "return=minimal",
    };

    const { body, ...httpResponse } =
          await ordersController.createOrder(collect);

    const jsonResponse = JSON.parse(String(body));
    const httpStatusCode = httpResponse.statusCode;

    res.status(httpStatusCode).json(jsonResponse);
  } catch (error) {
    console.error("Failed to create order:", error);
    res.status(500).json({ error: "Failed to create order." });
  }
}

export async function capturePaypalOrder(req: Request, res: Response) {
  try {
    const { orderID } = req.params;
    const collect = {
      id: orderID,
      prefer: "return=minimal",
    };

    const { body, ...httpResponse } =
          await ordersController.captureOrder(collect);

    const jsonResponse = JSON.parse(String(body));
    const httpStatusCode = httpResponse.statusCode;

    res.status(httpStatusCode).json(jsonResponse);
  } catch (error) {
    console.error("Failed to create order:", error);
    res.status(500).json({ error: "Failed to capture order." });
  }
}

export async function loadPaypalDefault(req: Request, res: Response) {
  try {
    const clientToken = await getClientToken();
    res.json({
      clientToken,
      mode: isPayPalLive ? "live" : "sandbox",
    });
  } catch (error) {
    console.error("PayPal setup error:", error);
    res.status(500).json({ error: "Failed to initialize PayPal" });
  }
}
// <END_EXACT_CODE>

// ---------------------------------------------------------------------------
// Reusable server-side helpers (used by flows that compute the amount on the
// server and capture the order on the server, e.g. trainer bookings). These
// share the same PayPal client/controllers as the request handlers above.
// ---------------------------------------------------------------------------

// Create an order for a server-trusted amount. `value` must be a string with
// two decimals (e.g. "60.00"). Returns the parsed order JSON (contains `id`).
export async function createOrderForAmount(
  value: string,
  currency: string = "USD",
  intent: string = "CAPTURE",
): Promise<any> {
  const collect = {
    body: {
      intent,
      purchaseUnits: [
        {
          amount: {
            currencyCode: currency,
            value,
          },
        },
      ],
    },
    prefer: "return=minimal",
  };
  const { body } = await ordersController.createOrder(collect);
  return JSON.parse(String(body));
}

// Capture a previously created order by id. Returns the parsed capture JSON
// (contains `status` and `id`) plus the HTTP status code.
export async function captureOrderById(
  orderID: string,
): Promise<{ json: any; statusCode: number }> {
  const collect = {
    id: orderID,
    prefer: "return=minimal",
  };
  try {
    const { body, ...httpResponse } = await ordersController.captureOrder(collect);
    return { json: JSON.parse(String(body)), statusCode: httpResponse.statusCode };
  } catch (err: any) {
    // If the order was already captured (e.g. a retried / double-clicked
    // confirm where the first capture succeeded), treat it as success so we
    // don't 402 a student who has already paid. Any other error propagates.
    let text = "";
    try {
      text = JSON.stringify(err?.result ?? err?.body ?? err?.message ?? err);
    } catch {
      text = String(err);
    }
    if (text.includes("ALREADY_CAPTURED")) {
      return { json: { status: "COMPLETED", id: orderID }, statusCode: 200 };
    }
    throw err;
  }
}
