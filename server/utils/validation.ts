// Input validation and sanitization utilities

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedData?: Record<string, any>;
}

// Sanitize string input - remove dangerous characters
export function sanitizeString(input: string | null | undefined): string {
  if (!input) return '';
  return input
    .trim()
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[<>\"\'`;]/g, '') // Remove potentially dangerous chars
    .substring(0, 10000); // Limit length
}

// Validate email format
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
}

// Validate phone number (international format)
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/;
  return phoneRegex.test(phone.replace(/\s/g, '')) && phone.length <= 20;
}

// Validate positive number
export function isValidPositiveNumber(value: any): boolean {
  const num = Number(value);
  return !isNaN(num) && num > 0 && num < 1000000;
}

// Validate UUID format
export function isValidUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

// Course validation
export function validateCourse(data: any): ValidationResult {
  const errors: string[] = [];
  
  if (!data.nameAr || typeof data.nameAr !== 'string' || data.nameAr.trim().length < 2) {
    errors.push('اسم الدورة مطلوب ويجب أن يكون أكثر من حرفين');
  }
  
  if (!data.descriptionAr || typeof data.descriptionAr !== 'string' || data.descriptionAr.trim().length < 10) {
    errors.push('وصف الدورة مطلوب ويجب أن يكون أكثر من 10 أحرف');
  }
  
  if (!isValidPositiveNumber(data.individualPrice)) {
    errors.push('السعر يجب أن يكون رقماً موجباً');
  }
  
  if (data.sessionsPerPackage && !isValidPositiveNumber(data.sessionsPerPackage)) {
    errors.push('عدد الجلسات يجب أن يكون رقماً موجباً');
  }
  
  if (data.sessionDurationMinutes && !isValidPositiveNumber(data.sessionDurationMinutes)) {
    errors.push('مدة الجلسة يجب أن تكون رقماً موجباً');
  }

  const validCourseTypes = ['conversation', 'foundation', 'ielts', 'kids', 'embassy', 'exam', 'business', 'general', 'assessment'];
  if (data.courseType && !validCourseTypes.includes(data.courseType)) {
    errors.push('نوع الدورة غير صالح');
  }

  const validPricingTypes = ['duration-based', 'one-time'];
  if (data.pricingType && !validPricingTypes.includes(data.pricingType)) {
    errors.push('نوع التسعير غير صالح');
  }

  const validLevels = ['all', 'beginner', 'elementary', 'intermediate', 'advanced'];
  if (data.level) {
    const levels = data.level.split(',');
    for (const level of levels) {
      if (!validLevels.includes(level.trim())) {
        errors.push('المستوى غير صالح');
        break;
      }
    }
  }

  const sanitizedData: Record<string, any> = {
    nameAr: sanitizeString(data.nameAr),
    nameEn: sanitizeString(data.nameEn) || sanitizeString(data.nameAr),
    descriptionAr: sanitizeString(data.descriptionAr),
    descriptionEn: sanitizeString(data.descriptionEn) || sanitizeString(data.descriptionAr),
    courseType: data.courseType || 'general',
    courseCategory: sanitizeString(data.courseCategory) || null,
    level: data.level || 'all',
    overview: sanitizeString(data.overview) || null,
    notes: sanitizeString(data.notes) || null,
    pdfUrl: data.pdfUrl || null,
    individualPrice: Math.abs(Number(data.individualPrice)) || 0,
    duoPrice: Math.abs(Number(data.duoPrice)) || 0,
    groupPrice: Math.abs(Number(data.groupPrice)) || 0,
    adminPrice: (() => {
      if (data.adminPrice == null || data.adminPrice === '') return null;
      const ap = Math.abs(Number(data.adminPrice));
      if (ap <= 0) return null;
      return ap;
    })(),
    pricingType: validPricingTypes.includes(data.pricingType) ? data.pricingType : 'duration-based',
    sessionsPerMonth: data.sessionsPerMonth != null ? Math.min(Math.abs(Number(data.sessionsPerMonth)) || 0, 100) : null,
    sessionsPerPackage: Math.min(Math.abs(Number(data.sessionsPerPackage)) || 12, 100),
    sessionDurationMinutes: Math.min(Math.abs(Number(data.sessionDurationMinutes)) || 40, 180),
    isActive: Boolean(data.isActive),
    isFeatured: Boolean(data.isFeatured),
    tags: Array.isArray(data.tags) ? data.tags.map((t: any) => sanitizeString(String(t))).filter(Boolean).slice(0, 20) : [],
    allowedPlans: Array.isArray(data.allowedPlans) 
      ? data.allowedPlans.filter((p: any) => ['individual', 'duo', 'group'].includes(p)).slice(0, 3)
      : ['individual', 'duo', 'group'],
    valueBreakdown: Array.isArray(data.valueBreakdown) 
      ? data.valueBreakdown.map((v: any) => sanitizeString(String(v))).filter(Boolean).slice(0, 15) 
      : [],
  };

  if (data.slug !== undefined) {
    sanitizedData.slug = data.slug ? String(data.slug).toLowerCase().replace(/[^a-z0-9-]/g, '').substring(0, 100) : null;
  }
  if (data.pricingPackages !== undefined) {
    sanitizedData.pricingPackages = Array.isArray(data.pricingPackages) ? data.pricingPackages.slice(0, 20) : null;
  }
  if (data.icon !== undefined) {
    sanitizedData.icon = sanitizeString(data.icon) || 'BookOpen';
  }
  if (data.iconColor !== undefined) {
    sanitizedData.iconColor = sanitizeString(data.iconColor) || '#3498db';
  }
  if (data.sortOrder !== undefined) {
    sanitizedData.sortOrder = Math.abs(Number(data.sortOrder)) || 0;
  }
  if (data.centerId !== undefined) {
    sanitizedData.centerId = data.centerId ? String(data.centerId) : null;
  }

  return { isValid: errors.length === 0, errors, sanitizedData };
}

// Registration validation
export function validateRegistration(data: any): ValidationResult {
  const errors: string[] = [];

  if (!data.fullName || typeof data.fullName !== 'string' || data.fullName.trim().length < 3) {
    errors.push('الاسم الكامل مطلوب ويجب أن يكون أكثر من 3 أحرف');
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('البريد الإلكتروني غير صالح');
  }

  if (!data.phone || !isValidPhone(data.phone)) {
    errors.push('رقم الهاتف غير صالح');
  }

  const validPaymentMethods = ['cliq', 'wallet', 'card', 'bank'];
  if (data.paymentMethod && !validPaymentMethods.includes(data.paymentMethod)) {
    errors.push('طريقة الدفع غير صالحة');
  }

  if (data.finalPrice && !isValidPositiveNumber(data.finalPrice)) {
    errors.push('السعر غير صالح');
  }

  const sanitizedData = {
    fullName: sanitizeString(data.fullName),
    email: data.email?.toLowerCase().trim(),
    phone: data.phone?.replace(/[^\d+\-\s()]/g, '').trim(),
    registrationPath: data.registrationPath === 'wait' ? 'wait' : 'now',
    level: sanitizeString(data.level) || null,
    courseType: sanitizeString(data.courseType) || null,
    studyTimes: Array.isArray(data.studyTimes) ? data.studyTimes.map((t: any) => sanitizeString(String(t))).slice(0, 10) : [],
    goals: sanitizeString(data.goals) || null,
    packageType: sanitizeString(data.packageType) || 'individual',
    durationMonths: Math.min(Math.max(Number(data.durationMonths) || 1, 1), 12),
    friends: Array.isArray(data.friends) ? data.friends.slice(0, 5).map((f: any) => ({
      name: sanitizeString(f.name),
      phone: f.phone?.replace(/[^\d+\-\s()]/g, '').trim() || '',
    })) : [],
    paymentMethod: data.paymentMethod || 'cliq',
    basePrice: Math.abs(Number(data.basePrice)) || 0,
    durationDiscount: Math.abs(Number(data.durationDiscount)) || 0,
    couponDiscount: Math.abs(Number(data.couponDiscount)) || 0,
    finalPrice: Math.abs(Number(data.finalPrice)) || 0,
    couponCode: sanitizeString(data.couponCode) || null,
    wantsAssessment: Boolean(data.wantsAssessment),
    centerId: data.centerId ? String(data.centerId) : null,
    centerName: sanitizeString(data.centerName) || null,
  };

  return { isValid: errors.length === 0, errors, sanitizedData };
}

// Payment validation
export function validatePayment(data: any): ValidationResult {
  const errors: string[] = [];

  if (!data.registrationId) {
    errors.push('معرف التسجيل مطلوب');
  }

  if (!isValidPositiveNumber(data.amount)) {
    errors.push('المبلغ يجب أن يكون رقماً موجباً');
  }

  const validMethods = ['cliq', 'wallet', 'card', 'bank', 'paypal'];
  if (!validMethods.includes(data.paymentMethod)) {
    errors.push('طريقة الدفع غير صالحة');
  }

  const sanitizedData: Record<string, any> = {
    registrationId: data.registrationId,
    amount: Math.abs(Number(data.amount)) || 0,
    paymentMethod: data.paymentMethod,
    paymentProvider: sanitizeString(data.paymentProvider) || 'manual',
    status: data.status || 'pending',
    description: sanitizeString(data.description) || null,
  };

  if (data.transactionId) {
    sanitizedData.transactionId = sanitizeString(data.transactionId);
  }

  return { isValid: errors.length === 0, errors, sanitizedData };
}

// Coupon validation
export function validateCoupon(data: any): ValidationResult {
  const errors: string[] = [];

  if (!data.code || typeof data.code !== 'string' || data.code.trim().length < 3) {
    errors.push('رمز الكوبون مطلوب ويجب أن يكون أكثر من 3 أحرف');
  }

  if (!data.discountPercent || !isValidPositiveNumber(data.discountPercent) || Number(data.discountPercent) > 100) {
    errors.push('نسبة الخصم يجب أن تكون بين 1 و 100');
  }

  const sanitizedData = {
    code: data.code?.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 20),
    discountPercent: Math.min(Math.max(Number(data.discountPercent) || 0, 0), 100),
    description: sanitizeString(data.description) || null,
    maxUses: Math.min(Math.abs(Number(data.maxUses)) || 1000, 10000),
    currentUses: Math.abs(Number(data.currentUses)) || 0,
    validFrom: data.validFrom || null,
    validUntil: data.validUntil || null,
    isActive: Boolean(data.isActive),
  };

  return { isValid: errors.length === 0, errors, sanitizedData };
}
