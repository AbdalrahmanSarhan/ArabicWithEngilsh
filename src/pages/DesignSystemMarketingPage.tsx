import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Monitor, Smartphone, Instagram, Facebook, Youtube, Twitter, Linkedin, ArrowLeft, CheckCircle, XCircle, Camera, Type, Palette, Layout, Maximize, AlertTriangle, Eye, Image, Layers, Grid3X3, Play, MessageSquare, Heart, Share2, Zap, Target, TrendingUp, Clock, Users, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';

const DesignSystemMarketingPage: React.FC = () => {
  const [copied, setCopied] = useState('');
  const [activeNav, setActiveNav] = useState('dimensions');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['dimensions', 'instagram-algo', 'safe-zones', 'content-strategy', 'brand-templates', 'dos-donts', 'imagery', 'checklist'];
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) {
          setActiveNav(id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const navItems = [
    { id: 'dimensions', label: 'Dimensions' },
    { id: 'instagram-algo', label: 'Instagram' },
    { id: 'safe-zones', label: 'Safe Zones' },
    { id: 'content-strategy', label: 'Strategy' },
    { id: 'brand-templates', label: 'Templates' },
    { id: 'dos-donts', label: "Do's & Don'ts" },
    { id: 'imagery', label: 'Imagery' },
    { id: 'checklist', label: 'Checklist' },
  ];

  const platforms = [
    {
      name: 'Instagram',
      icon: Instagram,
      color: '#E4405F',
      sizes: [
        { type: 'Profile Photo', dims: '320 × 320 px', ratio: '1:1', note: 'Displays as circle' },
        { type: 'Feed Post (Portrait)', dims: '1080 × 1350 px', ratio: '4:5', note: 'Best performer' },
        { type: 'Feed Post (Square)', dims: '1080 × 1080 px', ratio: '1:1', note: 'Classic format' },
        { type: 'Feed Post (Landscape)', dims: '1080 × 566 px', ratio: '1.91:1', note: 'Wide view' },
        { type: 'Stories / Reels', dims: '1080 × 1920 px', ratio: '9:16', note: 'Full screen vertical' },
        { type: 'Carousel Slide', dims: '1080 × 1350 px', ratio: '4:5', note: 'Up to 20 slides' },
      ]
    },
    {
      name: 'Facebook',
      icon: Facebook,
      color: '#1877F2',
      sizes: [
        { type: 'Profile Photo', dims: '196 × 196 px', ratio: '1:1', note: 'Circle crop' },
        { type: 'Cover Photo', dims: '820 × 312 px', ratio: '2.63:1', note: 'Banner image' },
        { type: 'Feed Post (Portrait)', dims: '1080 × 1350 px', ratio: '4:5', note: 'Vertical best' },
        { type: 'Feed Post (Square)', dims: '1080 × 1080 px', ratio: '1:1', note: 'Standard' },
        { type: 'Stories', dims: '1080 × 1920 px', ratio: '9:16', note: 'Full screen' },
        { type: 'Event Cover', dims: '1920 × 1005 px', ratio: '1.91:1', note: 'Event pages' },
      ]
    },
    {
      name: 'X (Twitter)',
      icon: Twitter,
      color: '#000000',
      sizes: [
        { type: 'Profile Photo', dims: '400 × 400 px', ratio: '1:1', note: 'Circle display' },
        { type: 'Header Banner', dims: '1500 × 500 px', ratio: '3:1', note: 'Max 5MB' },
        { type: 'Tweet Image', dims: '1200 × 675 px', ratio: '16:9', note: 'Landscape best' },
        { type: 'Tweet Square', dims: '1080 × 1080 px', ratio: '1:1', note: 'May get cropped' },
        { type: 'Card Image', dims: '800 × 418 px', ratio: '1.91:1', note: 'Link previews' },
      ]
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      color: '#0A66C2',
      sizes: [
        { type: 'Profile Photo', dims: '400 × 400 px', ratio: '1:1', note: 'Max 8MB' },
        { type: 'Cover Photo', dims: '1584 × 396 px', ratio: '4:1', note: 'Personal profile' },
        { type: 'Company Cover', dims: '1128 × 191 px', ratio: '5.9:1', note: 'Company page' },
        { type: 'Post (Landscape)', dims: '1200 × 627 px', ratio: '1.91:1', note: 'Link posts' },
        { type: 'Post (Square)', dims: '1200 × 1200 px', ratio: '1:1', note: 'Max 5MB' },
        { type: 'Post (Vertical)', dims: '720 × 900 px', ratio: '4:5', note: 'Mobile only' },
      ]
    },
    {
      name: 'TikTok',
      icon: Play,
      color: '#000000',
      sizes: [
        { type: 'Profile Photo', dims: '200 × 200 px', ratio: '1:1', note: 'Min size' },
        { type: 'Video', dims: '1080 × 1920 px', ratio: '9:16', note: 'Vertical only' },
        { type: 'Photo Post', dims: '1080 × 1920 px', ratio: '9:16', note: '4:5 also works' },
        { type: 'Carousel', dims: '1080 × 1920 px', ratio: '9:16', note: 'Or 1:1' },
      ]
    },
    {
      name: 'YouTube',
      icon: Youtube,
      color: '#FF0000',
      sizes: [
        { type: 'Profile Photo', dims: '800 × 800 px', ratio: '1:1', note: 'Shows at 98px' },
        { type: 'Channel Banner', dims: '2560 × 1440 px', ratio: '16:9', note: 'Safe: 1235×338' },
        { type: 'Video Thumbnail', dims: '1280 × 720 px', ratio: '16:9', note: 'Max 2MB' },
        { type: 'Community Post', dims: '1200 × 1200 px', ratio: '1:1', note: 'Square' },
      ]
    },
    {
      name: 'Snapchat',
      icon: MessageSquare,
      color: '#FFFC00',
      sizes: [
        { type: 'Stories', dims: '1080 × 1920 px', ratio: '9:16', note: 'Full screen' },
        { type: 'Image Ads', dims: '1080 × 1920 px', ratio: '9:16', note: 'Max 15MB' },
        { type: 'Spotlight', dims: '1080 × 1920 px', ratio: '9:16', note: 'Under 60 sec' },
      ]
    },
  ];

  const quickRef = [
    { label: 'Profile Photos', size: '400 × 400 px', ratio: '1:1', platforms: 'All' },
    { label: 'Square Post', size: '1080 × 1080 px', ratio: '1:1', platforms: 'IG, FB, X, LI' },
    { label: 'Portrait Post', size: '1080 × 1350 px', ratio: '4:5', platforms: 'IG, FB' },
    { label: 'Stories / Reels', size: '1080 × 1920 px', ratio: '9:16', platforms: 'IG, FB, TT, SC' },
    { label: 'Landscape Post', size: '1200 × 675 px', ratio: '16:9', platforms: 'X, YT, LI' },
    { label: 'Video Thumbnail', size: '1280 × 720 px', ratio: '16:9', platforms: 'YT' },
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="ltr">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link to="/design-system" className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors flex-shrink-0" aria-label="Back to Design System">
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-xl font-bold text-gray-900 truncate">Marketing & Media Guide</h1>
              <p className="text-xs sm:text-sm text-gray-500 truncate hidden sm:block">Social media dimensions, algorithms & design guidelines — 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-[10px] sm:text-xs font-medium">
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              Updated 2026
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-100 sticky top-[53px] sm:top-[65px] z-40 overflow-x-auto scrollbar-hide">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex gap-1 sm:gap-4">
          {navItems.map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`py-2.5 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeNav === section.id
                  ? 'text-blue-600 border-blue-500'
                  : 'text-gray-500 border-transparent hover:text-blue-600 hover:border-blue-300'
              }`}
            >
              {section.label}
            </a>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-12">

        {/* SECTION 1: Social Media Dimensions */}
        <motion.section id="dimensions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 pb-3 border-b border-gray-200">
            <Maximize className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 inline-block mr-2 mb-0.5" />
            Social Media Dimensions — 2026
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">All the sizes you need for every major platform, updated February 2026.</p>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              Quick Reference — Most Used Sizes
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 pr-3 text-gray-500 font-medium">Type</th>
                    <th className="text-left py-2 pr-3 text-gray-500 font-medium">Size</th>
                    <th className="text-left py-2 pr-3 text-gray-500 font-medium">Ratio</th>
                    <th className="text-left py-2 text-gray-500 font-medium">Platforms</th>
                  </tr>
                </thead>
                <tbody>
                  {quickRef.map((item, i) => (
                    <tr key={i} className="border-b border-gray-100 last:border-0">
                      <td className="py-2.5 pr-3 font-medium text-gray-900">{item.label}</td>
                      <td className="py-2.5 pr-3">
                        <button
                          onClick={() => copyToClipboard(item.size, `qr-${i}`)}
                          className="font-mono text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1"
                        >
                          {item.size}
                          {copied === `qr-${i}` ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 opacity-40" />}
                        </button>
                      </td>
                      <td className="py-2.5 pr-3 text-gray-500">{item.ratio}</td>
                      <td className="py-2.5 text-gray-500">{item.platforms}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 sm:space-y-6">
            {platforms.map((platform, pi) => (
              <div key={pi} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: platform.color + '15' }}>
                    <platform.icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: platform.color }} />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{platform.name}</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 sm:px-6 py-2 text-gray-500 font-medium">Type</th>
                        <th className="text-left px-3 py-2 text-gray-500 font-medium">Dimensions</th>
                        <th className="text-left px-3 py-2 text-gray-500 font-medium">Ratio</th>
                        <th className="text-left px-3 py-2 text-gray-500 font-medium">Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {platform.sizes.map((size, si) => (
                        <tr key={si} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                          <td className="px-4 sm:px-6 py-2.5 font-medium text-gray-900 whitespace-nowrap">{size.type}</td>
                          <td className="px-3 py-2.5">
                            <button
                              onClick={() => copyToClipboard(size.dims, `${platform.name}-${si}`)}
                              className="font-mono text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1 whitespace-nowrap"
                            >
                              {size.dims}
                              {copied === `${platform.name}-${si}` ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 opacity-40" />}
                            </button>
                          </td>
                          <td className="px-3 py-2.5 text-gray-500 whitespace-nowrap">
                            <span className="px-1.5 py-0.5 bg-gray-100 rounded text-[10px] sm:text-xs">{size.ratio}</span>
                          </td>
                          <td className="px-3 py-2.5 text-gray-500 whitespace-nowrap">{size.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 sm:mt-6 bg-blue-50 border border-blue-200 rounded-2xl p-4 sm:p-6">
            <h3 className="font-semibold text-blue-900 mb-3 text-sm sm:text-base flex items-center gap-2">
              <Target className="w-4 h-4 text-blue-600" />
              Universal Rules — 2026
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {[
                { text: 'Standard width: 1080px for most feed images', icon: Monitor },
                { text: 'Vertical (4:5, 9:16) outperforms square on all platforms', icon: Smartphone },
                { text: 'Always upload highest resolution available', icon: Maximize },
                { text: 'Center key content — cropping varies by device', icon: Layout },
                { text: 'JPG/PNG for images, MP4 for video', icon: Image },
                { text: 'Test on both mobile and desktop before publishing', icon: Eye },
              ].map((rule, i) => (
                <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-blue-800">
                  <rule.icon className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-blue-500" />
                  {rule.text}
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* SECTION 2: Instagram Algorithm */}
        <motion.section id="instagram-algo" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 pb-3 border-b border-gray-200">
            <Instagram className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500 inline-block mr-2 mb-0.5" />
            Instagram Algorithm & Design — 2026
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">How to design content that performs well with Instagram's algorithm.</p>

          <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 rounded-2xl border border-pink-200 p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm sm:text-base">Top 3 Ranking Factors (Confirmed by Adam Mosseri)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {[
                { rank: '1', title: 'Watch Time', desc: 'How long people watch your content. The #1 signal for Reels.', icon: Clock, color: 'text-red-600 bg-red-100' },
                { rank: '2', title: 'Sends / Shares', desc: 'DM shares are weighted 3-5× higher than likes. Best signal for new audiences.', icon: Share2, color: 'text-purple-600 bg-purple-100' },
                { rank: '3', title: 'Likes per Reach', desc: 'Still important for reaching existing followers.', icon: Heart, color: 'text-pink-600 bg-pink-100' },
              ].map((factor, i) => (
                <div key={i} className="bg-white rounded-xl p-3 sm:p-4 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold ${factor.color}`}>
                      #{factor.rank}
                    </span>
                    <h4 className="font-semibold text-gray-900 text-sm sm:text-base">{factor.title}</h4>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600">{factor.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm sm:text-base">Content Performance by Format</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { format: 'Reels', best: 'Discovery & new audiences', metric: '2.46% avg engagement', icon: Play, color: '#E4405F' },
                { format: 'Carousels', best: 'Saves & existing followers', metric: '10.15% engagement (up to 20 slides)', icon: Layers, color: '#833AB4' },
                { format: 'Stories', best: 'Intimacy & engagement', metric: '+35% reach for <10K accounts', icon: Clock, color: '#F56040' },
                { format: 'Feed Photos', best: 'Brand presence', metric: '0.70% avg engagement', icon: Image, color: '#405DE6' },
              ].map((item, i) => (
                <div key={i} className="p-3 sm:p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: item.color + '15' }}>
                    <item.icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: item.color }} />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm mb-1">{item.format}</h4>
                  <p className="text-xs text-gray-500 mb-2">{item.best}</p>
                  <p className="text-[10px] sm:text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-lg inline-block">{item.metric}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm sm:text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              Algorithm-Friendly Design Tips
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'First 3 Seconds Matter', desc: 'Use motion, bold text, or a hook to grab attention immediately. This determines if the algorithm promotes your content.', icon: Zap },
                { title: 'Design for Silent Viewing', desc: 'Burn in captions/subtitles. 85% of social media video is watched without sound.', icon: Type },
                { title: 'Original Content Only', desc: 'Instagram penalizes reposts and watermarked content. 60-80% reach drop for aggregator accounts.', icon: AlertTriangle },
                { title: 'Loop Your Reels', desc: 'Content that loops seamlessly gets algorithmic advantage — viewers rewatch, increasing watch time.', icon: Play },
                { title: 'Use Trending Audio Early', desc: 'Use trending audio within 24-72 hours before oversaturation. Trending sounds boost discovery.', icon: BarChart3 },
                { title: 'Consistency > Frequency', desc: '3-4 high-quality posts per week. Consistent accounts get 5× more engagement per post.', icon: Target },
                { title: 'Optimal Reel Length', desc: 'Sweet spot is up to 3 minutes. Short enough for completion, long enough for value.', icon: Clock },
                { title: 'Trial Reels Feature', desc: 'Shows content to non-followers first. If it performs well, post broadly. Reduces risk.', icon: Users },
              ].map((tip, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <tip.icon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-gray-900 text-xs sm:text-sm">{tip.title}</h4>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* SECTION 3: Safe Zones */}
        <motion.section id="safe-zones" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 pb-3 border-b border-gray-200">
            <Grid3X3 className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 inline-block mr-2 mb-0.5" />
            Safe Zones & Text Placement
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">Keep important elements inside these safe areas to avoid UI overlays.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {[
              {
                title: 'Instagram Stories',
                canvas: '1080 × 1920 px',
                safeArea: '950 × 1420 px',
                buffers: [
                  { label: 'Top', value: '250px', reason: 'Username, profile icon, close button' },
                  { label: 'Bottom', value: '250px', reason: 'Reply bar, link stickers' },
                  { label: 'Sides', value: '65px each', reason: 'Edge interaction areas' },
                ],
                color: '#F56040',
              },
              {
                title: 'Instagram Reels',
                canvas: '1080 × 1920 px',
                safeArea: '1010 × 1280 px',
                buffers: [
                  { label: 'Top', value: '108px', reason: 'Header UI elements' },
                  { label: 'Bottom', value: '320px', reason: 'Captions, engagement buttons' },
                  { label: 'Left', value: '60px', reason: 'Edge padding' },
                  { label: 'Right', value: '120px', reason: 'Like, comment, share buttons' },
                ],
                color: '#E4405F',
              },
              {
                title: 'TikTok Videos',
                canvas: '1080 × 1920 px',
                safeArea: '960 × 1380 px',
                buffers: [
                  { label: 'Top', value: '150px', reason: 'Following/For You tabs' },
                  { label: 'Bottom', value: '270px', reason: 'Captions, sound info' },
                  { label: 'Right', value: '120px', reason: 'Like, comment, share, bookmark' },
                ],
                color: '#000000',
              },
              {
                title: 'YouTube Shorts',
                canvas: '1080 × 1920 px',
                safeArea: '960 × 1400 px',
                buffers: [
                  { label: 'Top', value: '120px', reason: 'Search, camera icons' },
                  { label: 'Bottom', value: '280px', reason: 'Title, likes, comments' },
                  { label: 'Right', value: '100px', reason: 'Action buttons' },
                ],
                color: '#FF0000',
              },
            ].map((zone, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: zone.color }} />
                  <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{zone.title}</h3>
                </div>

                <div className="relative w-full max-w-[200px] mx-auto mb-4" style={{ aspectRatio: '9/16' }}>
                  <div className="absolute inset-0 rounded-xl border-2 border-dashed border-gray-300 bg-gray-100">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-[9px] text-gray-400">{zone.canvas}</p>
                    </div>
                  </div>
                  <div
                    className="absolute rounded-lg border-2"
                    style={{
                      borderColor: zone.color,
                      backgroundColor: zone.color + '10',
                      top: zone.title.includes('Stories') ? '13%' : zone.title.includes('Reels') ? '5.6%' : zone.title.includes('TikTok') ? '7.8%' : '6.25%',
                      bottom: zone.title.includes('Stories') ? '13%' : zone.title.includes('Reels') ? '16.7%' : zone.title.includes('TikTok') ? '14%' : '14.6%',
                      left: zone.title.includes('Reels') ? '5.5%' : '5%',
                      right: zone.title.includes('Reels') ? '11%' : zone.title.includes('TikTok') ? '11%' : zone.title.includes('YouTube') ? '9.3%' : '6%',
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-[8px] font-medium" style={{ color: zone.color }}>SAFE ZONE</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] sm:text-xs">
                    <span className="text-gray-500">Canvas</span>
                    <span className="font-mono text-gray-700">{zone.canvas}</span>
                  </div>
                  <div className="flex justify-between text-[10px] sm:text-xs">
                    <span className="text-gray-500">Safe Area</span>
                    <span className="font-mono font-medium" style={{ color: zone.color }}>{zone.safeArea}</span>
                  </div>
                  <div className="border-t border-gray-100 pt-1.5 mt-1.5 space-y-1">
                    {zone.buffers.map((buf, bi) => (
                      <div key={bi} className="flex items-start gap-2 text-[10px] sm:text-xs">
                        <span className="font-medium text-gray-700 w-12 flex-shrink-0">{buf.label}:</span>
                        <span className="font-mono text-gray-500">{buf.value}</span>
                        <span className="text-gray-400 hidden sm:inline">— {buf.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 sm:mt-6 bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">Typography Rules for Social Media</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Min Font Size', value: '42px+', desc: 'Readable on mobile screens' },
                { label: 'Max Line Length', value: '< 30 chars', desc: 'Per line for readability' },
                { label: 'Line Spacing', value: '1.3×', desc: 'For comfortable reading' },
                { label: 'Contrast Ratio', value: '≥ 4.5:1', desc: 'WCAG AA compliance' },
              ].map((rule, i) => (
                <div key={i} className="p-3 rounded-xl bg-gray-50 text-center">
                  <p className="text-lg sm:text-2xl font-bold text-blue-600">{rule.value}</p>
                  <p className="text-xs font-medium text-gray-900 mt-1">{rule.label}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{rule.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 sm:mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-6">
            <h3 className="font-semibold text-amber-900 mb-2 text-sm sm:text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              The 70-80% Rule
            </h3>
            <p className="text-xs sm:text-sm text-amber-800">
              Keep all critical text, logos, and CTAs within the <strong>central 70-80% of your frame</strong>. Leave the top and bottom 10-15% free for platform UI overlays (username, reply bars, stickers, captions). This rule applies to ALL vertical content across all platforms.
            </p>
          </div>
        </motion.section>

        {/* SECTION 4: Content Strategy */}
        <motion.section id="content-strategy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 pb-3 border-b border-gray-200">
            <Target className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500 inline-block mr-2 mb-0.5" />
            Content Strategy Guide
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">Best practices for creating engaging marketing content for "عربي مع إنجليزي".</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'Color Consistency',
                desc: 'Always use brand blue (#3498db) as your primary color. Pair with white text for CTAs and dark backgrounds for contrast.',
                icon: Palette,
                color: '#3498db',
                tips: ['Primary: #3498db', 'Dark mode: #2968ed', 'Accent: #f39c12', 'Avoid random blues']
              },
              {
                title: 'Font Hierarchy',
                desc: 'Use Cairo for Arabic headlines, Tajawal for body text, and Inter for English. Keep consistent across all platforms.',
                icon: Type,
                color: '#8b5cf6',
                tips: ['Headlines: Cairo Bold', 'Body: Tajawal Regular', 'English: Inter Medium', 'Min 42px for social']
              },
              {
                title: 'Visual Identity',
                desc: 'Use the logo with proper clear space. Never stretch, rotate, or change colors outside the brand palette.',
                icon: Image,
                color: '#ec4899',
                tips: ['Clear space = logo height', 'Blue on light BG', 'White on dark BG', 'Never crop the logo']
              },
              {
                title: 'Bilingual Content',
                desc: 'Arabic is primary (right-aligned). English is secondary. Use dual-language layouts with clear visual hierarchy.',
                icon: Layout,
                color: '#10b981',
                tips: ['Arabic top/right', 'English bottom/left', 'Same font sizes', 'RTL-aware spacing']
              },
              {
                title: 'CTA Design',
                desc: 'Call-to-action buttons should be high-contrast, actionable, and placed within the safe zone for stories/reels.',
                icon: Zap,
                color: '#f59e0b',
                tips: ['White text on #3498db', 'Rounded corners (12px)', 'Action verbs in Arabic', 'Above fold always']
              },
              {
                title: 'Engagement Hooks',
                desc: 'Start with a question in Arabic. Use before/after, quizzes, or "Did you know?" formats to drive interaction.',
                icon: MessageSquare,
                color: '#ef4444',
                tips: ['هل تعلم؟ format', 'Before/After reveals', 'Quiz carousels', 'Save-worthy tips']
              },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: item.color + '15' }}>
                  <item.icon className="w-5 h-5" style={{ color: item.color }} />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-1">{item.title}</h3>
                <p className="text-xs text-gray-500 mb-3">{item.desc}</p>
                <div className="space-y-1">
                  {item.tips.map((tip, ti) => (
                    <div key={ti} className="flex items-center gap-1.5 text-[10px] sm:text-xs text-gray-600">
                      <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                      {tip}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* SECTION 5: Brand Templates */}
        <motion.section id="brand-templates" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 pb-3 border-b border-gray-200">
            <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500 inline-block mr-2 mb-0.5" />
            Brand Post Templates
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">Ready-to-use template structures for social media posts.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'Educational Post',
                ratio: '4:5 (1080×1350)',
                structure: ['Brand header with logo', 'Arabic headline (Cairo Bold)', 'English translation (Inter)', 'Visual example/illustration', 'CTA button at bottom'],
                bg: 'linear-gradient(135deg, #ebf5fb 0%, #d6eaf8 100%)',
                textColor: '#1a5276'
              },
              {
                title: 'Tip Carousel',
                ratio: '4:5 (1080×1350)',
                structure: ['Cover: Bold question in Arabic', 'Slides 2-8: One tip per slide', 'Consistent header bar', 'Swipe indicator on each slide', 'Last slide: CTA + website'],
                bg: 'linear-gradient(135deg, #3498db 0%, #2968ed 100%)',
                textColor: '#ffffff'
              },
              {
                title: 'Story / Reel',
                ratio: '9:16 (1080×1920)',
                structure: ['Hook text in first 3 seconds', 'Content in center safe zone', 'Subtitle bar at bottom', 'Logo watermark top-left', 'Swipe up CTA'],
                bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                textColor: '#ffffff'
              },
              {
                title: 'Quote Post',
                ratio: '1:1 (1080×1080)',
                structure: ['Brand gradient background', 'Large Arabic quote (Cairo)', 'English translation smaller', 'Author/source credit', 'Logo + handle'],
                bg: 'linear-gradient(135deg, #f39c12 0%, #e74c3c 100%)',
                textColor: '#ffffff'
              },
              {
                title: 'Before / After',
                ratio: '4:5 (1080×1350)',
                structure: ['Split layout (top/bottom)', '"Before" with wrong example', '"After" with correct example', 'Highlight the difference', 'Brand footer'],
                bg: 'linear-gradient(180deg, #fef3c7 0%, #ecfdf5 100%)',
                textColor: '#1e3a5f'
              },
              {
                title: 'Announcement',
                ratio: '1:1 (1080×1080)',
                structure: ['Gradient brand background', 'Emoji + headline', 'Key details (date, price)', 'Registration CTA', 'Social links footer'],
                bg: 'linear-gradient(135deg, #3498db 0%, #8e44ad 100%)',
                textColor: '#ffffff'
              },
            ].map((template, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="p-4 sm:p-5 flex items-start gap-3">
                  <div
                    className="w-16 sm:w-20 rounded-lg flex-shrink-0 flex items-center justify-center"
                    style={{
                      background: template.bg,
                      aspectRatio: template.ratio.includes('9:16') ? '9/16' : template.ratio.includes('4:5') ? '4/5' : '1/1',
                    }}
                  >
                    <span className="text-[8px] sm:text-[9px] font-bold opacity-80" style={{ color: template.textColor }}>
                      {template.ratio.split(' ')[0]}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm mb-1">{template.title}</h3>
                    <p className="text-[10px] text-gray-400 mb-2">{template.ratio}</p>
                    <ol className="space-y-0.5">
                      {template.structure.map((step, si) => (
                        <li key={si} className="text-[10px] sm:text-xs text-gray-600 flex items-start gap-1.5">
                          <span className="w-3.5 h-3.5 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center text-[8px] flex-shrink-0 mt-0.5">{si + 1}</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* SECTION 6: Do's & Don'ts */}
        <motion.section id="dos-donts" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 pb-3 border-b border-gray-200">
            <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500 inline-block mr-2 mb-0.5" />
            Marketing Do's & Don'ts
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">Visual rules for maintaining brand consistency across all marketing materials.</p>

          {[
            {
              category: 'Brand Usage on Social Media',
              items: [
                {
                  do: { title: 'Use brand colors consistently', desc: 'Primary blue (#3498db) for all CTAs and highlights across every platform.' },
                  dont: { title: 'Mix random colors', desc: 'Avoid using different shades of blue or off-brand colors in posts.' },
                  doPreview: { bg: '#3498db', text: 'سجّل الآن', textColor: '#fff' },
                  dontPreview: { bg: '#0000ff', text: 'سجّل الآن', textColor: '#fff' },
                },
                {
                  do: { title: 'Logo with clear space', desc: 'Maintain minimum clear space equal to the logo height around all sides.' },
                  dont: { title: 'Crowd the logo', desc: "Don't place text, images, or other elements touching the logo." },
                  doPreview: { bg: '#f8fafc', text: '', textColor: '', logo: true, clearSpace: true },
                  dontPreview: { bg: '#f8fafc', text: '', textColor: '', logo: true, clearSpace: false },
                },
              ]
            },
            {
              category: 'Content Design',
              items: [
                {
                  do: { title: 'Keep text in safe zones', desc: 'All important text and CTAs within the central 70-80% of the frame.' },
                  dont: { title: 'Place text at edges', desc: 'Text at edges gets cut off by platform UI elements and cropping.' },
                  doPreview: { bg: '#f8fafc', text: 'مركز ✓', textColor: '#3498db', centered: true },
                  dontPreview: { bg: '#f8fafc', text: 'حافة ✗', textColor: '#ef4444', edge: true },
                },
                {
                  do: { title: 'High contrast text', desc: 'White text on dark/brand backgrounds. Dark text on light backgrounds.' },
                  dont: { title: 'Low contrast text', desc: 'Light gray text on white backgrounds is unreadable, especially on mobile.' },
                  doPreview: { bg: '#1e293b', text: 'تعلّم الإنجليزية', textColor: '#ffffff' },
                  dontPreview: { bg: '#ffffff', text: 'تعلّم الإنجليزية', textColor: '#d1d5db' },
                },
              ]
            },
            {
              category: 'Typography in Social Media',
              items: [
                {
                  do: { title: 'Use brand fonts (Cairo/Tajawal)', desc: 'Maintain typographic consistency. Cairo for headlines, Tajawal for body.' },
                  dont: { title: 'Use generic or decorative fonts', desc: 'Avoid Comic Sans, Papyrus, or generic system fonts for Arabic content.' },
                  doPreview: { bg: '#f0f9ff', text: 'تعلّم بسهولة', textColor: '#1e3a5f', fontFamily: "'Cairo', sans-serif" },
                  dontPreview: { bg: '#f0f9ff', text: 'تعلّم بسهولة', textColor: '#1e3a5f', fontFamily: "'Comic Sans MS', cursive" },
                },
                {
                  do: { title: 'Readable font sizes (42px+)', desc: 'Social media is viewed on mobile. Text must be large enough to read at a glance.' },
                  dont: { title: 'Tiny text (under 24px)', desc: 'Small text gets lost on mobile feeds and is unreadable in story/reel format.' },
                  doPreview: { bg: '#f0f9ff', text: 'كبير', textColor: '#1e3a5f', fontSize: '28px' },
                  dontPreview: { bg: '#f0f9ff', text: 'صغير جداً لا يُقرأ', textColor: '#94a3b8', fontSize: '10px' },
                },
              ]
            },
            {
              category: 'Image & Video Quality',
              items: [
                {
                  do: { title: 'Use high-res images (1080px+)', desc: 'Always upload at the recommended dimensions. Quality matters for credibility.' },
                  dont: { title: 'Use pixelated or stretched images', desc: 'Low quality images damage brand perception and reduce engagement.' },
                  doPreview: { bg: 'linear-gradient(135deg, #ebf5fb, #d6eaf8)', text: 'HD ✓', textColor: '#3498db', sharp: true },
                  dontPreview: { bg: '#e5e7eb', text: '???', textColor: '#9ca3af', blurry: true },
                },
                {
                  do: { title: 'Correct aspect ratios', desc: 'Use platform-recommended ratios (4:5 for feed, 9:16 for stories/reels).' },
                  dont: { title: 'Wrong aspect ratios', desc: 'Posting 16:9 landscape in stories or mismatched ratios causes ugly cropping.' },
                  doPreview: { bg: '#f0fdf4', text: '4:5', textColor: '#16a34a', correctRatio: true },
                  dontPreview: { bg: '#fef2f2', text: '??:??', textColor: '#ef4444', wrongRatio: true },
                },
              ]
            },
          ].map((category, ci) => (
            <div key={ci} className="mb-6 sm:mb-8">
              <h3 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">{category.category}</h3>
              <div className="space-y-3">
                {category.items.map((item, ii) => (
                  <div key={ii} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-green-50 border border-green-200 rounded-xl p-3 sm:p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <h4 className="font-medium text-green-900 text-xs sm:text-sm">{item.do.title}</h4>
                      </div>
                      <div
                        className="w-full h-20 sm:h-24 rounded-lg mb-2 flex items-center justify-center overflow-hidden border border-green-200"
                        style={{ background: item.doPreview.bg }}
                      >
                        {(item.doPreview as any).logo ? (
                          <div className={`${(item.doPreview as any).clearSpace ? 'p-4' : 'p-0'}`}>
                            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                              <span className="text-white text-xs font-bold">Logo</span>
                            </div>
                          </div>
                        ) : (
                          <span
                            className="font-bold"
                            dir="rtl"
                            style={{
                              color: item.doPreview.textColor,
                              fontFamily: (item.doPreview as any).fontFamily || "'Cairo', sans-serif",
                              fontSize: (item.doPreview as any).fontSize || '18px',
                              ...(item.doPreview as any).centered ? { textAlign: 'center' as const } : {},
                            }}
                          >
                            {item.doPreview.text}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] sm:text-xs text-green-700">{item.do.desc}</p>
                    </div>

                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 sm:p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                        <h4 className="font-medium text-red-900 text-xs sm:text-sm">{item.dont.title}</h4>
                      </div>
                      <div
                        className="w-full h-20 sm:h-24 rounded-lg mb-2 flex items-center justify-center overflow-hidden border border-red-200"
                        style={{
                          background: item.dontPreview.bg,
                          ...(item.dontPreview as any).blurry ? { filter: 'blur(1px)' } : {},
                        }}
                      >
                        {(item.dontPreview as any).logo ? (
                          <div className={`${(item.dontPreview as any).clearSpace ? 'p-4' : 'p-0'} flex gap-0`}>
                            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                              <span className="text-white text-xs font-bold">Logo</span>
                            </div>
                            <span className="text-xs text-gray-600 -ml-1 mt-1">Text too close</span>
                          </div>
                        ) : (
                          <span
                            className="font-bold"
                            dir="rtl"
                            style={{
                              color: item.dontPreview.textColor,
                              fontFamily: (item.dontPreview as any).fontFamily || "'Cairo', sans-serif",
                              fontSize: (item.dontPreview as any).fontSize || '18px',
                              ...(item.dontPreview as any).edge ? { position: 'relative' as const, top: '-20px', right: '-30px' } : {},
                            }}
                          >
                            {item.dontPreview.text}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] sm:text-xs text-red-700">{item.dont.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </motion.section>

        {/* SECTION 7: Imagery Guidelines */}
        <motion.section id="imagery" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 pb-3 border-b border-gray-200">
            <Camera className="w-5 h-5 sm:w-6 sm:h-6 text-teal-500 inline-block mr-2 mb-0.5" />
            Marketing Imagery Guidelines
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">Photography and visual style rules for marketing content.</p>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm sm:text-base">Photography Style for Social Media</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'Warm & Natural Lighting', titleAr: 'إضاءة طبيعية ودافئة', desc: 'Use natural light when possible. Avoid harsh shadows and overly processed filters.', icon: '☀️' },
                { title: 'Authentic & Diverse', titleAr: 'أصيل ومتنوع', desc: 'Show real people from diverse backgrounds in genuine learning situations.', icon: '🌍' },
                { title: 'Education Context', titleAr: 'سياق تعليمي', desc: 'Include elements of learning: books, laptops, classrooms, conversations, study groups.', icon: '📚' },
                { title: 'Brand Blue Overlay', titleAr: 'طبقة الأزرق', desc: 'Apply brand blue (#3498db) at 10-15% opacity on hero images and featured posts.', icon: '🎨' },
                { title: 'Clean Backgrounds', titleAr: 'خلفيات نظيفة', desc: 'Use simple, uncluttered backgrounds. Content should be the focus, not the background.', icon: '✨' },
                { title: 'Consistent Mood', titleAr: 'أجواء متسقة', desc: 'Warm, welcoming, motivating. Every image should convey progress and achievement.', icon: '🎯' },
              ].map((item, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-xl bg-gray-50">
                  <span className="text-xl sm:text-2xl flex-shrink-0">{item.icon}</span>
                  <div>
                    <h4 className="font-medium text-gray-900 text-xs sm:text-sm">{item.title}</h4>
                    <p className="text-[10px] text-gray-400" dir="rtl">{item.titleAr}</p>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm sm:text-base">Color Filters for Marketing Images</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: 'Brand Blue Overlay', nameAr: 'طبقة أزرق', color: 'rgba(52,152,219,0.15)', usage: 'Hero images, featured posts' },
                { name: 'Warm Tint', nameAr: 'صبغة دافئة', color: 'rgba(243,156,18,0.10)', usage: 'Testimonials, success stories' },
                { name: 'Cool Tone', nameAr: 'نغمة باردة', color: 'rgba(41,104,237,0.10)', usage: 'Professional, corporate content' },
                { name: 'No Filter', nameAr: 'بدون فلتر', color: 'transparent', usage: 'Product shots, screenshots' },
              ].map((filter, i) => (
                <button
                  key={i}
                  onClick={() => copyToClipboard(filter.color, `filter-${i}`)}
                  className="group text-left"
                >
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden border border-gray-200 mb-2">
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300" />
                    <div className="absolute inset-0" style={{ backgroundColor: filter.color }} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      {filter.color === 'transparent' ? (
                        <span className="text-[10px] text-gray-500">Original</span>
                      ) : (
                        <div className="w-8 h-8 rounded-full border-2 border-white/60" style={{ backgroundColor: filter.color }} />
                      )}
                    </div>
                    {copied === `filter-${i}` && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-xl">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs font-medium text-gray-900 truncate">{filter.name}</p>
                  <p className="text-[10px] text-gray-400 truncate" dir="rtl">{filter.nameAr}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5 hidden sm:block">{filter.usage}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">Image Selection Rules for Marketing</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { text: 'High resolution: minimum 1080px width for social, 1200px for ads', good: true },
                { text: 'Consistent warm color temperature across all posts', good: true },
                { text: 'People showing positive engagement and learning', good: true },
                { text: 'Diverse representation of Arabic-speaking learners', good: true },
                { text: 'Clean, uncluttered compositions with clear focal points', good: true },
                { text: 'Stock photos with obvious posing or fake expressions', good: false },
                { text: 'Low quality, pixelated, or stretched images', good: false },
                { text: 'Images with competing brand colors (red, green logos)', good: false },
                { text: 'Cluttered backgrounds that distract from the message', good: false },
                { text: 'Images with visible watermarks from other platforms', good: false },
              ].map((rule, i) => (
                <div key={i} className={`flex items-start gap-2 text-xs sm:text-sm p-2 rounded-lg ${rule.good ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
                  {rule.good ? <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-500" /> : <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />}
                  {rule.text}
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* SECTION 8: Pre-Publish Checklist */}
        <motion.section id="checklist" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 pb-3 border-b border-gray-200">
            <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500 inline-block mr-2 mb-0.5" />
            Pre-Publish Checklist
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">Go through this before publishing any marketing content.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'Design Quality',
                color: '#3498db',
                checks: [
                  'Correct aspect ratio for the platform',
                  'Text within safe zone (70-80% center)',
                  'Font size 42px+ for readability',
                  'Brand colors used consistently',
                  'High-res image (not pixelated)',
                  'Logo with proper clear space',
                ]
              },
              {
                title: 'Content',
                color: '#10b981',
                checks: [
                  'Arabic text is right-aligned (RTL)',
                  'No spelling/grammar errors',
                  'Clear call-to-action (CTA)',
                  'Caption written with relevant hashtags',
                  'Alt text added for accessibility',
                  'Bilingual content balanced',
                ]
              },
              {
                title: 'Platform Optimization',
                color: '#8b5cf6',
                checks: [
                  'Tested on mobile device before posting',
                  'Preview in Instagram/platform app',
                  'Grid preview checked (profile harmony)',
                  'Captions burned in for video/reels',
                  'First 3 seconds have a strong hook',
                  'Trending audio selected (if Reel)',
                ]
              },
            ].map((section, si) => (
              <div key={si} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
                <h3 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: section.color }} />
                  {section.title}
                </h3>
                <div className="space-y-2">
                  {section.checks.map((check, ci) => (
                    <label key={ci} className="flex items-start gap-2 text-xs sm:text-sm text-gray-600 cursor-pointer hover:text-gray-900 transition-colors">
                      <input type="checkbox" className="mt-0.5 rounded border-gray-300 text-blue-500 focus:ring-blue-500" />
                      {check}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 sm:mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 sm:p-6">
            <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Design Workflow Summary</h3>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {[
                'Choose platform & ratio',
                'Apply safe zone template',
                'Design in brand style',
                'Add Arabic + English text',
                'Review on mobile',
                'Export & publish',
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs sm:text-sm text-blue-800 bg-white px-3 py-1.5 rounded-full border border-blue-200">
                  <span className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">{i + 1}</span>
                  {step}
                </div>
              ))}
            </div>
          </div>
        </motion.section>

      </main>

      <footer className="bg-white border-t border-gray-200 py-4 sm:py-6 mt-8">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-400">Arabic with English — Marketing & Media Guide v1.0</p>
          <Link to="/design-system" className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            Back to Design System
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default DesignSystemMarketingPage;
