import { useState, useCallback, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu'
import {
  ChevronLeft, ChevronRight, Sparkles, Users, Eye, ListChecks, Brain,
  Handshake, ArrowLeft, Maximize, Minimize, Volume2, Square,
  Share2, Printer, Moon, Sun, Check, Loader2, X,
  HelpCircle, Search, Gamepad2,
  BarChart3, Trophy, PenLine, Trash2, Plus, RotateCcw, Star, Lock,
  Heart, Palette, Bot, Columns2, Send, WifiOff, Download,
  Menu
} from 'lucide-react'

// ===== Types =====
interface Trait { text: string }

interface Pattern {
  id: number
  name: string
  color: string
  colorLight: string
  colorLightDark: string
  colorDark: string
  colorDarkDark: string
  borderColor: string
  image: string
  identify: string
  traits: Trait[]
  behaviors: Trait[]
  howToDeal: string
}

interface PatternNote {
  id: string
  name: string
  note: string
  createdAt: number
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  points: number
  check: (state: AchievementState) => boolean
}

interface AchievementState {
  viewedPatterns: number[]
  ttsUsed: boolean
  sharedPattern: boolean
  printedPattern: boolean
  quizCompleted: boolean
  notesAdded: number
  darkModeUsed: boolean
  fullscreenUsed: boolean
  tourCompleted: boolean
  allAchievementsUnlocked: boolean
  favoritesUsed: boolean
  themeChanged: boolean
  compareUsed: boolean
}

interface QuizQuestion {
  question: string
  options: { text: string; patternId: number }[]
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// ===== Theme Gradients =====
const themeGradients: Record<string, string> = {
  purple: 'from-purple-700 via-purple-600 to-indigo-700',
  teal: 'from-teal-700 via-teal-600 to-cyan-700',
  rose: 'from-rose-700 via-rose-600 to-pink-700',
  amber: 'from-amber-700 via-amber-600 to-orange-700',
  emerald: 'from-emerald-700 via-emerald-600 to-green-700',
}

const themeButtonGradients: Record<string, string> = {
  purple: 'from-purple-600 to-indigo-700',
  teal: 'from-teal-600 to-cyan-700',
  rose: 'from-rose-600 to-pink-700',
  amber: 'from-amber-600 to-orange-700',
  emerald: 'from-emerald-600 to-green-700',
}

const themeHoverGradients: Record<string, string> = {
  purple: 'hover:from-purple-700 hover:to-indigo-800',
  teal: 'hover:from-teal-700 hover:to-cyan-800',
  rose: 'hover:from-rose-700 hover:to-pink-800',
  amber: 'hover:from-amber-700 hover:to-orange-800',
  emerald: 'hover:from-emerald-700 hover:to-green-800',
}

const themeColors: Record<string, { bg: string; ring: string; text: string }> = {
  purple: { bg: 'bg-purple-500', ring: 'ring-purple-400', text: 'text-purple-600' },
  teal: { bg: 'bg-teal-500', ring: 'ring-teal-400', text: 'text-teal-600' },
  rose: { bg: 'bg-rose-500', ring: 'ring-rose-400', text: 'text-rose-600' },
  amber: { bg: 'bg-amber-500', ring: 'ring-amber-400', text: 'text-amber-600' },
  emerald: { bg: 'bg-emerald-500', ring: 'ring-emerald-400', text: 'text-emerald-600' },
}

// ===== Patterns Data =====
const patterns: Pattern[] = [
  {
    id: 1, name: 'المتدرب المشاغب',
    color: 'from-purple-500 to-purple-700',
    colorLight: 'bg-purple-50', colorLightDark: 'dark:bg-purple-950/40',
    colorDark: 'text-purple-900', colorDarkDark: 'dark:text-purple-200',
    borderColor: 'border-purple-400',
    image: '/patterns/troublemaker.png',
    identify: 'يمكن التعرف عليه من طريقة جلوسه المختلفة عن الاخرين. ويحاول جذب الانتباه بأي طريقة. ويجادل المدرب لأي سبب.',
    traits: [{ text: 'تقليدي' }, { text: 'منخفض الذكاء' }, { text: 'يفتقد الثقة' }, { text: 'يلتزم بالقواعد واللوائح' }, { text: 'لا يميل إلى المخاطرة' }, { text: 'عديم الخيال والابتكار' }, { text: 'سلبي في وجهات نظره' }],
    behaviors: [{ text: 'لا تغريه الأفكار الجديدة' }, { text: 'يهتم جدا بالتفاصيل' }, { text: 'يثير الكثير من الاعتراضات' }, { text: 'يعود دائما لذكر الماضي' }, { text: 'ذو عادات عنيفة' }, { text: 'يصعب حثه على اقتناص فرص جديدة' }, { text: 'عالي الصوت' }],
    howToDeal: 'يجب أن يحتفظ المدرب بهدوئه. ولا يدخل معه في جدال نهائي، ولا يحول النقاش الى جوانب شخصية، ويتركه حتى يتصرف تصرف أحمق ويتركه للمشاركين الاخرين. كمدرب استمر في موقفك الإيجابي. اعتمد على نجاحك في الخبرات الماضية. أكد له أن لديك كثيرا من الشواهد التي تؤيد افكارك الجديدة. رد على جميع الاعتراضات بصبر. قدم افكارك الجديدة ببطء وبطريقة مقنعة.',
  },
  {
    id: 2, name: 'المتدرب الايجابي',
    color: 'from-orange-400 to-orange-600',
    colorLight: 'bg-orange-50', colorLightDark: 'dark:bg-orange-950/40',
    colorDark: 'text-orange-900', colorDarkDark: 'dark:text-orange-200',
    borderColor: 'border-orange-400',
    image: '/patterns/positive.png',
    identify: 'يظهر عليه الاهتمام ويصغى للمدرب جيداً. ويحاول ان يشارك فى المناقشات ويمتاز بالحماس الذي ربما يصل لحد الاندفاع.',
    traits: [{ text: 'جاد' }, { text: 'معقول' }, { text: 'حاسم' }, { text: 'ذكي' }, { text: 'مكتف بذاته' }, { text: 'متحمس' }, { text: 'يهتم بالنتائج' }],
    behaviors: [{ text: 'يوجه الأسئلة' }, { text: 'يقدم اعتراضات مقبولة' }, { text: 'يصغي ويستمع' }, { text: 'يتخذ قراراته' }, { text: 'يقدم اقتراحات بناءة' }, { text: 'واقعي ومفاوض عادل' }, { text: 'يفكر بالمستقبل \u2013 واثق' }, { text: 'منضبط في مواعيده' }, { text: 'يبتكر ويبدع في عمله' }, { text: 'لديه قدرة على التكيف' }],
    howToDeal: 'يجب ان يستعين به المدرب لتحقيق الحيوية المطلوبة في التدريب. وسير المناقشات والتفاعل في التدريب، ولكن عليه بالحذر، فلا يدخل معه في حوار حول مرضوع إلا إذا كان ملما تماما بكل جوانبه، لكي تبقى العلاقة ايجابية تقبل تحدياته واستجب لها. وأفسح له المجال. استفذ من تقيمه ورؤيته للأمور. انتق الألفاظ عند الحديث معه.',
  },
  {
    id: 3, name: 'المتدرب المدعي',
    color: 'from-red-500 to-red-700',
    colorLight: 'bg-red-50', colorLightDark: 'dark:bg-red-950/40',
    colorDark: 'text-red-900', colorDarkDark: 'dark:text-red-200',
    borderColor: 'border-red-400',
    image: '/patterns/pretender.png',
    identify: 'يتحدث كثيراً ويدعى معرفة كل شئ والمعرفة الكاملة بكل الأمور يستخدم مبررات ومصادر ضعيفة في حواره.',
    traits: [{ text: 'مسيطر' }, { text: 'ساخر' }, { text: 'عنيد' }, { text: 'رافض' }, { text: 'مهدد' }, { text: 'متمسك برأيه' }, { text: 'متعال' }],
    behaviors: [{ text: 'يحتقر الآخرين' }, { text: 'يظهر معلوماته المتعالية' }, { text: 'يعلمك من علمك وعن عملك' }, { text: 'يفتخر ويمدح نفسه' }, { text: 'يبدي اعتراضات لا صله لها بالموضوع' }, { text: 'دائما متشكك ومرتاب' }, { text: 'يبرر اخطاءه دائما' }, { text: 'يظهر سلبيات الآخرين' }],
    howToDeal: 'يجب الا يسمح له المدرب بالسيطرة على المناقشة. حتى لا ينخدع فيه البعض. وعند عرض رأي أو اقتراح يطلب منه الشرح وكذلك المصادر الموثوقة لمعلوماته وعندما يثبت خطئه يتركه للمتدربين. كمدرب تلجا إلى معلوماته كنوع من الإطراء او المدح. تقبل تعليقاته، لا تغضب، بل حافظ على هدوئك. لا تنتقم. لا تناقشه امام الأخرين، أشعره بأهمية الاستفادة من آراء الآخرين. ورده إلى موضوع الحديث. اظهر محاسن الآخرين لديه.',
  },
  {
    id: 4, name: 'المتدرب غير المتعاون',
    color: 'from-green-500 to-green-700',
    colorLight: 'bg-green-50', colorLightDark: 'dark:bg-green-950/40',
    colorDark: 'text-green-900', colorDarkDark: 'dark:text-green-200',
    borderColor: 'border-green-400',
    image: '/patterns/uncooperative.png',
    identify: 'شخصية معترضة دائماً ولا يعجبه اي شئ في التدريب. ويكتفى بالنقد وابداء الاستياء. ولا يعرض خبرته ولا يستفيد من خبرات الاخرين.',
    traits: [{ text: 'انطوائي' }, { text: 'صامت' }, { text: 'لا يبدأ بالحوار' }, { text: 'أناني' }, { text: 'يحجب معارفه وخبراته عن الغير' }],
    behaviors: [{ text: 'لا تبدو انفعالات على وجهه' }, { text: 'قليل الحديث. ولا يتدخل فيه' }, { text: 'يبدي عدم اكتراثه بالحوار الذي يدور حوله' }, { text: 'إجاباته مقتضبة' }, { text: 'لا يقبل أو يقدم المعونة' }, { text: 'يصعب التفاهم معه' }, { text: 'يتجنب الإجابة عن اسئلتك' }, { text: 'لا يظهر اعتراضا أو رضا' }],
    howToDeal: 'يحاول المدرب ان يتعرف على خبراته ويستدل بها في الشرح ويشعره بالحاجة الى تلك الخبرات في مناقشات التدريب. يحاصره بالأسئلة دائما. فاجئه بأسئلة تدل على معرفتك بخبراته ومعارفه. واجه إجابته المختصرة بأسئلة استيضاحيه (كيف - وضح أكثر...). استغل كفاءته وذكاءه. لا تلومه لوما يسيء إلى ذاته. اشعره أنه يحتاج إلى الأخرين. أشركه في اعمال جماعية.',
  },
  {
    id: 5, name: 'المتدرب الخجول',
    color: 'from-rose-600 to-rose-800',
    colorLight: 'bg-rose-50', colorLightDark: 'dark:bg-rose-950/40',
    colorDark: 'text-rose-900', colorDarkDark: 'dark:text-rose-200',
    borderColor: 'border-rose-400',
    image: '/patterns/shy.png',
    identify: 'شخصية لا تحب الاختلاط. يحب العمل منفرداً. قد يكون مخلص في عمله، ولكن غير مهني لذلك لا يعرض خبرته لخجله من انتقاد الاخرين.',
    traits: [{ text: 'خجول' }, { text: 'قلق' }, { text: 'مرتاب' }, { text: 'يفتقد الثقة' }, { text: 'متردد' }, { text: 'يسهل تهديده' }],
    behaviors: [{ text: 'يجد صعوبة في اتخاذ القرار. ويؤجلها' }, { text: 'شديد التعلق بالقواعد والقوانين' }, { text: 'كثير الوعود عن المستقبل' }, { text: 'يحتاج إلى مزيد من التأكيدات' }, { text: 'يبحث عن المزيد من المعلومات' }, { text: 'صعوبة الاختلاط بالآخرين' }, { text: 'سريع الارتباك. ويشك في قدراته' }, { text: 'يحتاج إلى من يفكر له' }],
    howToDeal: 'يحاول المدرب ان يسند له بعض المهام البسيطة ويشركه في مواقف مضمون نجاحها امتدحه واظهر له التقدير لأشعاره بالثقة عند المشاركة في التدريب. كن معه صبورا. وكذلك حازما. رد على جميع الاعتراضات. اعطه التأكيدات. شجعه وبث الثقة في نفسه، وأثن على أعماله. افتح معه أبواب الموضوع، وادعه يفكر فيه.',
  },
  {
    id: 6, name: 'المتدرب الثرثار',
    color: 'from-blue-600 to-blue-800',
    colorLight: 'bg-blue-50', colorLightDark: 'dark:bg-blue-950/40',
    colorDark: 'text-blue-900', colorDarkDark: 'dark:text-blue-200',
    borderColor: 'border-blue-400',
    image: '/patterns/talkative.png',
    identify: 'شخصية متحدثة دائماً ولا تكف عن الكلام في اى شئ خارج موضوع التدريب. وكذلك يتحدث مع زميله بشكل جانبي. لا يهتم بنظرة المدرب ولا الاخرين.',
    traits: [{ text: 'واثق بنفسه' }, { text: 'ودود' }, { text: 'دافئ القلب' }, { text: 'كثير الكلام' }, { text: 'مسترخي الأعصاب' }, { text: 'منظم' }, { text: 'يشعر بالأمان' }, { text: 'كثير المرح' }],
    behaviors: [{ text: 'يتحدث كثيرا' }, { text: 'يرحب بزواره' }, { text: 'يتحاشى الحديث في العمل' }, { text: 'يشجع السلوك الودي' }, { text: 'يحب أن يقال عنه أنه لطيف' }, { text: 'لا يحافظ على مواعيده' }, { text: 'لا يهتم بالزمن أو بالتخطيط' }],
    howToDeal: 'يحاول المدرب ان يقاطعه بلباقة كلما أحس انه خرج عن الموضوع. ثم يوجهه الى قواعد العمل. يسأله أسئلة اجابتها بنعم أو بلا. لا تنخدع بالخروج عن الموضوع. واطلب منه تلخيص ما يقول. لا تركز نظرك عليه، وتجاهل تعليقاته. اسمح للمستمعين بمقاطعته كلما أصر على الحديث. حدد وقت ونقاط الحديث معه بدقة.',
  },
  {
    id: 7, name: 'المتدرب الكسول',
    color: 'from-yellow-400 to-yellow-600',
    colorLight: 'bg-yellow-50', colorLightDark: 'dark:bg-yellow-950/40',
    colorDark: 'text-yellow-900', colorDarkDark: 'dark:text-yellow-200',
    borderColor: 'border-yellow-400',
    image: '/patterns/lazy.png',
    identify: 'يتهرب دائماً من المشاركة او المناقشات ويشعر بأن أراءه لن تفيد ومعلوماته ضعيفة.',
    traits: [{ text: 'صعب التفاهم' }, { text: 'غير اجتماعي' }, { text: 'كقطعة الإسفنج يمتص كل معلومة' }, { text: 'غير عاطفي' }, { text: 'رزين أو وقور' }],
    behaviors: [{ text: 'لا يلتزم بأي شيء' }, { text: 'مستمع جيد' }, { text: 'يتجنب الإجابة عن أسئلتك' }, { text: 'يبدو شديد الانتقاد' }, { text: 'لا يرغب في إظهار اعتراضات' }, { text: 'يعتمد على الآخرين في إنجاز أعماله' }],
    howToDeal: 'يجب ان يوجه اليه المدرب اسئلة مباشرة بخصوص طبيعة عمله وخبرته ويجذبه للحوار. بإشعاره بتقدير رأيه. اجعل اسئلتك إليه أسئلة مفتوحة. استخدم الصمت لتجعله يجيب. ابحث عن نمط شخصيته قبل التعامل عن قرب منه. جرب أن تدخل في مرحلة اختتام الحديث. كن ودودا. ركز على الموضوعات التي تثير اهتمامه.',
  },
  {
    id: 8, name: 'المتدرب المتعالي',
    color: 'from-violet-500 to-violet-700',
    colorLight: 'bg-violet-50', colorLightDark: 'dark:bg-violet-950/40',
    colorDark: 'text-violet-900', colorDarkDark: 'dark:text-violet-200',
    borderColor: 'border-violet-400',
    image: '/patterns/arrogant.png',
    identify: 'يحاول اشعار الاخرين انهم اقل منه خصوصا إذا كان حاصل على درجة علمية أعلى منهم. ويستخدم غالبا مصطلحات عربية أو انجليزية يصعب عليهم فهما.',
    traits: [{ text: 'ذو تصميم أكيد' }, { text: 'يتصف بالقوة' }, { text: 'مناقش' }, { text: 'متصلب الرأي' }, { text: 'مغرور بنفسه' }, { text: 'عديم الثقة في الناس' }],
    behaviors: [{ text: 'لا يقوم بمساومة شاقة' }, { text: 'يطلب دائما الحصول على مزايا لنفسه' }, { text: 'يترك في نفسك انطباعا بأهميته' }, { text: 'يشير إلى مزايا الجهات الأخرى التي يتعامل معها' }, { text: 'يكثر من المقاطعة في الحديث' }],
    howToDeal: 'يجب ان لا يوجه المدرب اليه النقد ويصبر عليه. ويشعره بأهمية معلوماته. مع وضع حدود له تضعه في المكان الصحيح. تأكد أنك مستعد دائما. حافظ على هدوئك، وابق واقعيا. اصغ إليه جيدا. وكن حازما. الجأ إلى استخدام معلوماته والاستجابة لدواعي غروره. وجهه وانصحه بأسلوب غير مباشر. أشرك معه في الأعمال شخصيات متميزة ومبدعة. استفد من آرائه. اشعره بحاجته إلى الأخرين. تجنب مواطن إسارته.',
  },
  {
    id: 9, name: 'المتدرب المتصيد بأسئلته',
    color: 'from-cyan-400 to-cyan-600',
    colorLight: 'bg-cyan-50', colorLightDark: 'dark:bg-cyan-950/40',
    colorDark: 'text-cyan-900', colorDarkDark: 'dark:text-cyan-200',
    borderColor: 'border-cyan-400',
    image: '/patterns/questioner.png',
    identify: 'يحاول هذا المتدرب احراج المدرب امام المجموعة دائماً بالأسئلة، خصوصا في النقاط التي يفهمها.',
    traits: [{ text: 'عدواني' }, { text: 'سهل الغضب' }, { text: 'يسهل إهانته' }, { text: 'مندفع' }, { text: 'يعتمد على نفسه' }, { text: 'يائس' }, { text: 'يتمسك بآرائه' }, { text: 'متوتر الأعصاب' }, { text: 'منافس مناضل' }],
    behaviors: [{ text: 'يبدي عدم الاهتمام' }, { text: 'يرفض الأخرين' }, { text: 'يرفض الأفكار' }, { text: 'يستخدم أسلوب الهجوم على شخصك' }, { text: 'يشكوك إلى الأخرين' }, { text: 'يكثر من الصياح' }, { text: 'يحاول أن يروعك' }, { text: 'يشكو من أنك تضيع وقته' }],
    howToDeal: 'يجب ان لا يندفع المدرب في الاجابة على اسئلته. ويمكن الإجابة عنها بسؤال لجعله في موقف المدافع أو يعيد توجيه الأسئلة الى المشاركين. يستمع إليه بشكل جيد. يبتسم ولا ينفعل. يركز على مواضع الاتفاق أو الالتقاء معه. يتخذ المنطق لا العاطفة اساسا للنقاش معه. يطلب منه كتابة أسئلة الحاضرين، وحلوها لاستعرضها في النهاية. لا تستفز مشاعره.',
  },
]

const coverImages = [
  '/patterns/troublemaker.png', '/patterns/positive.png', '/patterns/pretender.png',
  '/patterns/uncooperative.png', '/patterns/shy.png', '/patterns/talkative.png',
  '/patterns/lazy.png', '/patterns/arrogant.png', '/patterns/questioner.png',
]

// ===== Quiz Questions =====
const quizQuestions: QuizQuestion[] = [
  {
    question: 'كيف تتعامل مع المعلومات الجديدة في التدريب؟',
    options: [
      { text: 'أرفضها وأثير الاعتراضات', patternId: 1 },
      { text: 'أستقبلها بحماس', patternId: 2 },
      { text: 'أدّعي معرفتها', patternId: 3 },
      { text: 'أبقى صامتاً', patternId: 4 },
    ],
  },
  {
    question: 'عندما يطلب المدرب المشاركة في نشاط جماعي...',
    options: [
      { text: 'أتطوع بحماس', patternId: 2 },
      { text: 'أحاول السيطرة', patternId: 8 },
      { text: 'أتهرب', patternId: 7 },
      { text: 'أشعر بالتوتر وأفضل العمل منفرداً', patternId: 5 },
    ],
  },
  {
    question: 'كيف تصف أسلوبك في الحوار؟',
    options: [
      { text: 'أتحدث كثيراً خارج الموضوع', patternId: 6 },
      { text: 'أطرح أسئلة صعبة لإحراج المدرب', patternId: 9 },
      { text: 'أجادل وأثير المشاكل', patternId: 1 },
      { text: 'أستمع وأشارك بذكاء', patternId: 2 },
    ],
  },
  {
    question: 'ماذا تفعل عندما لا تتفق مع المدرب؟',
    options: [
      { text: 'أجادله بصوت عالٍ', patternId: 1 },
      { text: 'أسأل أسئلة تحدي', patternId: 9 },
      { text: 'أبقى صامتاً', patternId: 4 },
      { text: 'أظهر معرفتي البديلة', patternId: 3 },
    ],
  },
  {
    question: 'كيف تتعامل مع زملائك؟',
    options: [
      { text: 'أشعر بالتفوق', patternId: 8 },
      { text: 'أساعدهم', patternId: 2 },
      { text: 'أتجاهلهم', patternId: 5 },
      { text: 'أتحدث معهم جانبياً', patternId: 6 },
    ],
  },
  {
    question: 'موقفك من الأنشطة العملية؟',
    options: [
      { text: 'أشارك بتكاسل', patternId: 7 },
      { text: 'أشارك بحماس', patternId: 2 },
      { text: 'أنتقدها', patternId: 1 },
      { text: 'أخاف من الفشل', patternId: 5 },
    ],
  },
  {
    question: 'كيف تتعامل مع التغذية الراجعة؟',
    options: [
      { text: 'أدافع عن نفسي', patternId: 3 },
      { text: 'أستمع وأتعلم', patternId: 2 },
      { text: 'أتجاهلها', patternId: 4 },
      { text: 'أشك في قدراتي', patternId: 5 },
    ],
  },
  {
    question: 'ماذا تفعل في استراحة التدريب؟',
    options: [
      { text: 'أتحدث مع الجميع', patternId: 6 },
      { text: 'أبقى وحيداً', patternId: 5 },
      { text: 'أتحدث عن إنجازاتي', patternId: 8 },
      { text: 'أرتاح فقط', patternId: 7 },
    ],
  },
]

// ===== Achievements Definition =====
const achievements: Achievement[] = [
  { id: 'explorer_first', title: 'المستكشف الأول', description: 'شاهد نمطاً واحداً', icon: '\uD83D\uDD0D', points: 10, check: (s) => s.viewedPatterns.length >= 1 },
  { id: 'explorer_all', title: 'المستكشف المكتمل', description: 'شاهد جميع الأنماط التسعة', icon: '\uD83D\uDD0D', points: 50, check: (s) => s.viewedPatterns.length >= 9 },
  { id: 'listener', title: 'المستمع', description: 'استخدم ميزة الاستماع', icon: '\uD83D\uDD0A', points: 20, check: (s) => s.ttsUsed },
  { id: 'sharer', title: 'المشارك', description: 'شارك نمطاً مع الآخرين', icon: '\uD83D\uDCE4', points: 15, check: (s) => s.sharedPattern },
  { id: 'printer', title: 'الطابع', description: 'اطبع نمطاً', icon: '\uD83D\uDDA8\uFE0F', points: 10, check: (s) => s.printedPattern },
  { id: 'challenger', title: 'المتحدي', description: 'أكمل الكويز', icon: '\uD83C\uDFAE', points: 30, check: (s) => s.quizCompleted },
  { id: 'writer_first', title: 'الكاتب', description: 'أضف أول ملاحظة', icon: '\uD83D\uDCDD', points: 20, check: (s) => s.notesAdded >= 1 },
  { id: 'writer_pro', title: 'الكاتب المتميز', description: 'أضف 3 ملاحظات أو أكثر', icon: '\uD83D\uDCDD', points: 40, check: (s) => s.notesAdded >= 3 },
  { id: 'night_owl', title: 'ليلي', description: 'استخدم الوضع الداكن', icon: '\uD83C\uDF19', points: 5, check: (s) => s.darkModeUsed },
  { id: 'fullscreen', title: 'شاشة كاملة', description: 'استخدم وضع الشاشة الكاملة', icon: '\uD83D\uDDA5\uFE0F', points: 5, check: (s) => s.fullscreenUsed },
  { id: 'guided', title: 'مرشد', description: 'أكمل الجولة الإرشادية', icon: '\uD83C\uDFAF', points: 10, check: (s) => s.tourCompleted },
  { id: 'fav_first', title: 'المفضل', description: 'أضف نمطاً إلى المفضلة', icon: '\uD83D\uDD16', points: 15, check: (s) => s.favoritesUsed },
  { id: 'theme_custom', title: 'المصمم', description: 'غيّر سمة الألوان', icon: '\uD83C\uDFA8', points: 10, check: (s) => s.themeChanged },
  { id: 'comparer', title: 'المقارن', description: 'استخدم أداة المقارنة', icon: '\uD83D\uDCCB', points: 15, check: (s) => s.compareUsed },
  { id: 'pro', title: 'المحترف', description: 'احصل على جميع الإنجازات', icon: '\uD83C\uDFC6', points: 100, check: (s) => s.allAchievementsUnlocked },
]

// ===== Tour Steps Definition =====
interface TourStep {
  target: string
  title: string
  description: string
  icon: React.ReactNode
  position: 'top' | 'bottom' | 'left' | 'right' | 'center'
  requireCards?: boolean
}

const tourSteps: TourStep[] = [
  {
    target: 'tour-discover',
    title: 'ابدأ الاستكشاف! 🚀',
    description: 'اضغط على هذا الزر لبدء استعراض الانماط التسعة للمتدربين والتعرف على خصائص كل نمط وكيفية التعامل معه.',
    icon: <Sparkles className="w-6 h-6" />,
    position: 'top',
  },
  {
    target: 'tour-darkmode',
    title: 'الوضع الداكن 🌙',
    description: 'اضغط هنا للتبديل بين الوضع الفاتح والوضع الداكن حسب راحتك، مفيد خاصة للقراءة ليلاً.',
    icon: <Moon className="w-6 h-6" />,
    position: 'bottom',
  },
  {
    target: 'tour-fullscreen',
    title: 'الشاشة الكاملة 🖥️',
    description: 'اضغط هنا لتشغيل وضع الشاشة الكاملة للحصول على تجربة قراءة بدون تشتت. اضغط مرة أخرى للخروج.',
    icon: <Maximize className="w-6 h-6" />,
    position: 'bottom',
  },
  {
    target: 'tour-tts',
    title: 'استماع بالعربية 🔊',
    description: 'اضغط على زر الاستماع ليتم قراءة محتوى النمط بالصوت باللغة العربية. اضغط مرة أخرى لإيقاف الصوت.',
    icon: <Volume2 className="w-6 h-6" />,
    position: 'bottom',
    requireCards: true,
  },
  {
    target: 'tour-share',
    title: 'مشاركة المحتوى 📤',
    description: 'شارك محتوى النمط مع الآخرين عبر تطبيقات المراسلة أو انسخ النص للحافظة بسهولة.',
    icon: <Share2 className="w-6 h-6" />,
    position: 'bottom',
    requireCards: true,
  },
  {
    target: 'tour-print',
    title: 'طباعة البطاقة 🖨️',
    description: 'اطبع بطاقة النمط الحالي بتنسيق مناسب لورقة A4 لاستخدامها كمرجع في التدريب.',
    icon: <Printer className="w-6 h-6" />,
    position: 'bottom',
    requireCards: true,
  },
  {
    target: 'tour-sections',
    title: 'الأقسام القابلة للطي 📂',
    description: 'اضغط على عنوان أي قسم لتوسيعه أو طيه. هذا يساعدك على التركيز في المعلومة التي تحتاجها خاصة على شاشات الهاتف.',
    icon: <ChevronLeft className="w-6 h-6" />,
    position: 'top',
    requireCards: true,
  },
  {
    target: 'tour-nav',
    title: 'التنقل بين الانماط ↔️',
    description: 'استخدم الأزرار للتنقل بين الانماط، أو اسحب الشاشة يميناً ويساراً. يمكنك أيضاً الضغط على النقاط للانتقال مباشرة لأي نمط.',
    icon: <ChevronLeft className="w-6 h-6" />,
    position: 'top',
    requireCards: true,
  },
]

// ===== Helper Functions =====
function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : defaultValue
  } catch {
    return defaultValue
  }
}

function saveToLocalStorage(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch { /* ignore */ }
}

function highlightText(text: string, query: string, darkMode: boolean): React.ReactNode {
  if (!query.trim()) return text
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part)
      ? <mark key={i} className={`px-0.5 rounded ${darkMode ? 'bg-yellow-500/40 text-yellow-200' : 'bg-yellow-200 text-yellow-900'}`}>{part}</mark>
      : part
  )
}


// ===== Main Component =====
export default function App() {
  // View state
  const [currentView, setCurrentView] = useState<'cover' | 'cards' | 'quiz' | 'stats' | 'compare'>('cover')
  const [currentCard, setCurrentCard] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const [cardVisible, setCardVisible] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    identify: true, traits: true, behaviors: true, deal: true, notes: false,
  })

  // TTS state
  const [isPlaying, setIsPlaying] = useState(false)
  const [isTTSLoading, setIsTTSLoading] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioUrlRef = useRef<string | null>(null)

  // Toast state
  const [toast, setToast] = useState<string | null>(null)

  // Tour state
  const [tourActive, setTourActive] = useState(false)
  const [tourStep, setTourStep] = useState(0)
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number; arrowDir: string }>({ top: 0, left: 0, arrowDir: 'bottom' })
  const [spotlightRect, setSpotlightRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  // Quiz state
  const [quizStep, setQuizStep] = useState(0)
  const [quizAnswers, setQuizAnswers] = useState<number[]>([])
  const [quizResult, setQuizResult] = useState<number | null>(null)
  const [quizCompleted, setQuizCompleted] = useState(false)

  // Notes state
  const [patternNotes, setPatternNotes] = useState<Record<number, PatternNote[]>>({})
  const [noteName, setNoteName] = useState('')
  const [noteText, setNoteText] = useState('')

  // Achievements state
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([])
  const [showAchievements, setShowAchievements] = useState(false)
  const [viewedPatterns, setViewedPatterns] = useState<number[]>([])
  const [ttsUsedFlag, setTtsUsedFlag] = useState(false)
  const [sharedFlag, setSharedFlag] = useState(false)
  const [printedFlag, setPrintedFlag] = useState(false)
  const [darkModeUsedFlag, setDarkModeUsedFlag] = useState(false)
  const [fullscreenUsedFlag, setFullscreenUsedFlag] = useState(false)
  const [tourCompletedFlag, setTourCompletedFlag] = useState(false)
  const [quizCompletedFlag, setQuizCompletedFlag] = useState(false)

  // Favorites state
  const [favorites, setFavorites] = useState<number[]>([])

  // Color theme state
  const [colorTheme, setColorTheme] = useState<'purple' | 'teal' | 'rose' | 'amber' | 'emerald'>('purple')
  const [showThemePicker, setShowThemePicker] = useState(false)

  // Chat state
  const [showChat, setShowChat] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  // Compare state
  const [compareIds, setCompareIds] = useState<[number, number]>([1, 2])

  // PWA state
  const [isOnline, setIsOnline] = useState(true)
  const [showInstallBanner, setShowInstallBanner] = useState(false)
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallGuide, setShowInstallGuide] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  // New achievement flags
  const [favoritesUsedFlag, setFavoritesUsedFlag] = useState(false)
  const [themeChangedFlag, setThemeChangedFlag] = useState(false)
  const [compareUsedFlag, setCompareUsedFlag] = useState(false)

  // Mount flag
  const [mounted, setMounted] = useState(false)

  const touchStartX = useRef(0)
  const touchEndX = useRef(0)
  const cardTopRef = useRef<HTMLDivElement>(null)
  const chatMessagesRef = useRef<HTMLDivElement>(null)
  const themePickerRef = useRef<HTMLDivElement>(null)

  // ===== Load from localStorage on mount =====
  useEffect(() => {
    setMounted(true)
    setPatternNotes(loadFromLocalStorage('patternNotes', {}))
    setUnlockedAchievements(loadFromLocalStorage('unlockedAchievements', []))
    setViewedPatterns(loadFromLocalStorage('viewedPatterns', []))
    setTtsUsedFlag(loadFromLocalStorage('ttsUsedFlag', false))
    setSharedFlag(loadFromLocalStorage('sharedFlag', false))
    setPrintedFlag(loadFromLocalStorage('printedFlag', false))
    setDarkModeUsedFlag(loadFromLocalStorage('darkModeUsedFlag', false))
    setFullscreenUsedFlag(loadFromLocalStorage('fullscreenUsedFlag', false))
    setTourCompletedFlag(loadFromLocalStorage('tourCompletedFlag', false))
    setQuizCompletedFlag(loadFromLocalStorage('quizCompletedFlag', false))
    setQuizResult(loadFromLocalStorage('quizResult', null))
    setFavorites(loadFromLocalStorage('patternFavorites', []))
    setColorTheme(loadFromLocalStorage('colorTheme', 'purple'))
    setChatMessages(loadFromLocalStorage('chatHistory', []))
    setFavoritesUsedFlag(loadFromLocalStorage('favoritesUsedFlag', false))
    setThemeChangedFlag(loadFromLocalStorage('themeChangedFlag', false))
    setCompareUsedFlag(loadFromLocalStorage('compareUsedFlag', false))
    setIsOnline(navigator.onLine)
    // Detect iOS and standalone mode
    const ua = navigator.userAgent
    setIsIOS(/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches || (window.navigator as unknown as { standalone?: boolean }).standalone === true)
  }, [])

  // ===== Save to localStorage on changes =====
  useEffect(() => { if (mounted) saveToLocalStorage('patternNotes', patternNotes) }, [patternNotes, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('unlockedAchievements', unlockedAchievements) }, [unlockedAchievements, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('viewedPatterns', viewedPatterns) }, [viewedPatterns, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('ttsUsedFlag', ttsUsedFlag) }, [ttsUsedFlag, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('sharedFlag', sharedFlag) }, [sharedFlag, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('printedFlag', printedFlag) }, [printedFlag, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('darkModeUsedFlag', darkModeUsedFlag) }, [darkModeUsedFlag, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('fullscreenUsedFlag', fullscreenUsedFlag) }, [fullscreenUsedFlag, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('tourCompletedFlag', tourCompletedFlag) }, [tourCompletedFlag, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('quizCompletedFlag', quizCompletedFlag) }, [quizCompletedFlag, mounted])
  useEffect(() => { if (mounted && quizResult !== null) saveToLocalStorage('quizResult', quizResult) }, [quizResult, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('patternFavorites', favorites) }, [favorites, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('colorTheme', colorTheme) }, [colorTheme, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('chatHistory', chatMessages) }, [chatMessages, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('favoritesUsedFlag', favoritesUsedFlag) }, [favoritesUsedFlag, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('themeChangedFlag', themeChangedFlag) }, [themeChangedFlag, mounted])
  useEffect(() => { if (mounted) saveToLocalStorage('compareUsedFlag', compareUsedFlag) }, [compareUsedFlag, mounted])

  // ===== PWA: Service Worker Registration =====
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* ignore */ })
    }
  }, [])

  // ===== PWA: Online/Offline tracking =====
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // ===== PWA: Install prompt =====
  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallEvent(e as BeforeInstallPromptEvent)
      setShowInstallBanner(true)
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
  }, [])

  // ===== Theme picker close on outside click =====
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (showThemePicker && themePickerRef.current && !themePickerRef.current.contains(e.target as Node)) {
        setShowThemePicker(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showThemePicker])

  // ===== Achievement checking =====
  const checkAchievements = useCallback(() => {
    const totalNotes = Object.values(patternNotes).reduce((acc, arr) => acc + arr.length, 0)
    const state: AchievementState = {
      viewedPatterns,
      ttsUsed: ttsUsedFlag,
      sharedPattern: sharedFlag,
      printedPattern: printedFlag,
      quizCompleted: quizCompletedFlag,
      notesAdded: totalNotes,
      darkModeUsed: darkModeUsedFlag,
      fullscreenUsed: fullscreenUsedFlag,
      tourCompleted: tourCompletedFlag,
      allAchievementsUnlocked: false,
      favoritesUsed: favoritesUsedFlag,
      themeChanged: themeChangedFlag,
      compareUsed: compareUsedFlag,
    }
    // Check if all other achievements are unlocked
    const otherUnlocked = achievements.filter(a => a.id !== 'pro').filter(a => a.check(state))
    state.allAchievementsUnlocked = otherUnlocked.length >= achievements.length - 1

    const newUnlocked = achievements.filter(a => a.check(state) && !unlockedAchievements.includes(a.id))
    if (newUnlocked.length > 0) {
      const newIds = newUnlocked.map(a => a.id)
      setUnlockedAchievements(prev => [...prev, ...newIds])
      newUnlocked.forEach(a => {
        showToast(`\uD83C\uDF89 إنجاز جديد: ${a.title} (+${a.points} نقطة)`)
      })
    }
  }, [patternNotes, viewedPatterns, ttsUsedFlag, sharedFlag, printedFlag, quizCompletedFlag, darkModeUsedFlag, fullscreenUsedFlag, tourCompletedFlag, unlockedAchievements, favoritesUsedFlag, themeChangedFlag, compareUsedFlag])

  useEffect(() => {
    if (mounted) checkAchievements()
  }, [mounted, checkAchievements])

  // ===== Total points calculation =====
  const totalPoints = unlockedAchievements.reduce((sum, id) => {
    const ach = achievements.find(a => a.id === id)
    return sum + (ach?.points || 0)
  }, 0)

  // ===== Dark mode effect =====
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      if (!darkModeUsedFlag) setDarkModeUsedFlag(true)
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode, darkModeUsedFlag])

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null }
    }
  }, [])

  // Check if first visit and auto-start tour
  useEffect(() => {
    const hasVisited = localStorage.getItem('patterns-app-visited')
    if (!hasVisited) {
      const timer = setTimeout(() => {
        setTourActive(true)
        setTourStep(0)
      }, 1200)
      return () => clearTimeout(timer)
    }
  }, [])

  // Update tooltip position when tour step changes
  useEffect(() => {
    if (!tourActive) return
    const step = tourSteps[tourStep]
    if (!step) return

    if (step.requireCards && currentView !== 'cards') {
      setCurrentView('cards')
      setCurrentCard(0)
      setExpandedSections({ identify: true, traits: true, behaviors: true, deal: true, notes: false })
    }

    const timer = setTimeout(() => {
      const targetEl = document.querySelector(`[data-tour="${step.target}"]`) as HTMLElement
      if (!targetEl) {
        setSpotlightRect(null)
        setTooltipPos({ top: window.innerHeight / 2 - 100, left: window.innerWidth / 2, arrowDir: 'bottom' })
        return
      }

      const rect = targetEl.getBoundingClientRect()
      const padding = 8
      setSpotlightRect({ top: rect.top - padding, left: rect.left - padding, width: rect.width + padding * 2, height: rect.height + padding * 2 })

      const tooltipWidth = 320
      const tooltipHeight = 200
      let top = 0, left = 0, arrowDir = 'bottom'

      if (step.position === 'bottom') { top = rect.bottom + 16; left = rect.left + rect.width / 2; arrowDir = 'top' }
      else if (step.position === 'top') { top = rect.top - tooltipHeight - 16; left = rect.left + rect.width / 2; arrowDir = 'bottom' }
      else if (step.position === 'left') { top = rect.top + rect.height / 2; left = rect.left - 16; arrowDir = 'right' }
      else if (step.position === 'right') { top = rect.top + rect.height / 2; left = rect.right + 16; arrowDir = 'left' }
      else { top = window.innerHeight / 2; left = window.innerWidth / 2; arrowDir = 'bottom' }

      top = Math.max(16, Math.min(top, window.innerHeight - tooltipHeight - 16))
      left = Math.max(tooltipWidth / 2 + 16, Math.min(left, window.innerWidth - tooltipWidth / 2 - 16))
      setTooltipPos({ top, left, arrowDir })
    }, 300)
    return () => clearTimeout(timer)
  }, [tourActive, tourStep, currentView])

  // Track pattern views
  useEffect(() => {
    if (currentView === 'cards' && !viewedPatterns.includes(patterns[currentCard].id)) {
      setViewedPatterns(prev => [...prev, patterns[currentCard].id])
    }
  }, [currentView, currentCard, viewedPatterns])

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight
    }
  }, [chatMessages])

  // ===== Handlers =====
  const showToast = useCallback((message: string, duration = 3000) => {
    setToast(message)
    setTimeout(() => setToast(null), duration)
  }, [])

  const toggleDarkMode = useCallback(() => setDarkMode(prev => !prev), [])

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => { setIsFullscreen(true); if (!fullscreenUsedFlag) setFullscreenUsedFlag(true) }).catch(() => {})
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }, [fullscreenUsedFlag])

  const toggleSection = useCallback((key: string) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const stopAudio = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; audioRef.current = null }
    if (audioUrlRef.current) { URL.revokeObjectURL(audioUrlRef.current); audioUrlRef.current = null }
    setIsPlaying(false)
  }, [])

  // Favorites handler
  const toggleFavorite = useCallback((id: number) => {
    setFavorites(prev => {
      if (prev.includes(id)) {
        return prev.filter(f => f !== id)
      } else {
        if (!favoritesUsedFlag) setFavoritesUsedFlag(true)
        return [...prev, id]
      }
    })
  }, [favoritesUsedFlag])

  // Chat send handler
  const handleChatSend = useCallback(async () => {
    if (!chatInput.trim() || chatLoading) return
    const userMessage: ChatMessage = { role: 'user', content: chatInput.trim() }
    setChatMessages(prev => [...prev, userMessage])
    setChatInput('')
    setChatLoading(true)
    try {
      const history = chatMessages.slice(-10)
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.content, history }),
      })
      const data = await response.json()
      if (data.response) {
        setChatMessages(prev => [...prev, { role: 'assistant', content: data.response }])
      } else {
        setChatMessages(prev => [...prev, { role: 'assistant', content: 'عذراً، لم أتمكن من الرد. حاول مرة أخرى.' }])
      }
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'عذراً، حدث خطأ في الاتصال. حاول مرة أخرى.' }])
    } finally {
      setChatLoading(false)
    }
  }, [chatInput, chatLoading, chatMessages])

  // Install app handler
  const handleInstallApp = useCallback(async () => {
    if (installEvent) {
      await installEvent.prompt()
      const { outcome } = await installEvent.userChoice
      if (outcome === 'accepted') {
        setShowInstallBanner(false)
        setInstallEvent(null)
        showToast('تم تثبيت التطبيق بنجاح! \uD83C\uDF89')
      }
    } else if (isIOS) {
      setShowInstallGuide(true)
    } else {
      setShowInstallGuide(true)
    }
  }, [installEvent, isIOS, showToast])

  // TTS handler
  const handleSpeak = useCallback(async () => {
    if (isPlaying) { stopAudio(); return }
    const pattern = patterns[currentCard]
    const fullText = `${pattern.name}. كيف تتعرف عليه: ${pattern.identify}. خصائصه: ${pattern.traits.map(t => t.text).join('، ')}. سلوكه: ${pattern.behaviors.map(b => b.text).join('، ')}. كيف تتعامل معه: ${pattern.howToDeal}`
    setIsTTSLoading(true)
    try {
      const response = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: fullText }) })
      if (!response.ok) { const errorData = await response.json().catch(() => ({})); throw new Error(errorData.error || 'TTS failed') }
      const blob = await response.blob()
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
      const url = URL.createObjectURL(blob)
      audioUrlRef.current = url
      const audio = new Audio(url)
      audioRef.current = audio
      audio.onended = () => setIsPlaying(false)
      audio.onerror = () => { setIsPlaying(false); showToast('حدث خطأ في تشغيل الصوت') }
      await audio.play()
      setIsPlaying(true)
      if (!ttsUsedFlag) setTtsUsedFlag(true)
    } catch (err) {
      console.error('TTS Error:', err)
      showToast('حدث خطأ في تحميل الصوت')
    } finally {
      setIsTTSLoading(false)
    }
  }, [currentCard, isPlaying, stopAudio, showToast, ttsUsedFlag])

  useEffect(() => { stopAudio() }, [currentCard, stopAudio])

  // Share handler
  const handleShare = useCallback(async () => {
    const pattern = patterns[currentCard]
    const shareText = `${pattern.name}\n\nكيف تتعرف عليه:\n${pattern.identify}\n\nخصائصه:\n${pattern.traits.map(t => '\u2022 ' + t.text).join('\n')}\n\nسلوكه:\n${pattern.behaviors.map(b => '\u2022 ' + b.text).join('\n')}\n\nكيف تتعامل معه:\n${pattern.howToDeal}\n\n---\nتطبيق انماط المتدربين - اعداد كوتش / اسامة الحلواني`
    if (navigator.share) { try { await navigator.share({ title: pattern.name, text: shareText }); if (!sharedFlag) setSharedFlag(true); return } catch { /* fall through */ } }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(shareText); showToast('تم نسخ محتوى البطاقة إلى الحافظة!'); if (!sharedFlag) setSharedFlag(true); return } } catch { /* fall through */ }
    try {
      const textarea = document.createElement('textarea'); textarea.value = shareText; textarea.style.position = 'fixed'; textarea.style.left = '-9999px'; textarea.style.top = '-9999px'
      document.body.appendChild(textarea); textarea.focus(); textarea.select(); document.execCommand('copy'); document.body.removeChild(textarea)
      showToast('تم نسخ محتوى البطاقة إلى الحافظة!'); if (!sharedFlag) setSharedFlag(true)
    } catch { showToast('لم يتم النسخ - حاول مرة أخرى') }
  }, [currentCard, showToast, sharedFlag])

  const handlePrint = useCallback(() => { window.print(); if (!printedFlag) setPrintedFlag(true) }, [printedFlag])

  const handleDiscover = () => {
    stopAudio()
    setCurrentView('cards')
    setCurrentCard(0)
    setExpandedSections({ identify: true, traits: true, behaviors: true, deal: true, notes: false })
  }

  const handleBack = () => {
    stopAudio()
    setCurrentView('cover')
    setCurrentCard(0)
  }

  const scrollToCardTop = useCallback(() => {
    if (cardTopRef.current) {
      const headerHeight = 56
      const elementTop = cardTopRef.current.getBoundingClientRect().top + window.scrollY - headerHeight - 12
      window.scrollTo({ top: elementTop, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const animateToCard = useCallback((targetIndex: number) => {
    if (isAnimating) return
    setDirection(targetIndex > currentCard ? 'next' : 'prev')
    setIsAnimating(true)
    setCardVisible(false)
    stopAudio()
    setTimeout(() => {
      setCurrentCard(targetIndex)
      setCardVisible(true)
      setTimeout(() => { setIsAnimating(false); scrollToCardTop() }, 350)
    }, 250)
  }, [isAnimating, currentCard, scrollToCardTop, stopAudio])

  const handleNext = useCallback(() => {
    if (currentCard < patterns.length - 1) animateToCard(currentCard + 1)
  }, [currentCard, animateToCard])

  const handlePrev = useCallback(() => {
    if (currentCard > 0) animateToCard(currentCard - 1)
  }, [currentCard, animateToCard])

  const handleTouchStart = useCallback((e: React.TouchEvent) => { touchStartX.current = e.changedTouches[0].screenX }, [])
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].screenX
    const diff = touchStartX.current - touchEndX.current
    if (Math.abs(diff) > 60) { if (diff > 0) handleNext(); else handlePrev() }
  }, [handleNext, handlePrev])

  // Tour handlers
  const startTour = useCallback(() => { setTourActive(true); setTourStep(0) }, [])
  const nextTourStep = useCallback(() => {
    if (tourStep < tourSteps.length - 1) { setTourStep(prev => prev + 1) }
    else { setTourActive(false); localStorage.setItem('patterns-app-visited', 'true'); if (!tourCompletedFlag) setTourCompletedFlag(true); showToast('\uD83C\uDF89 تم الانتهاء من الجولة الإرشادية!') }
  }, [tourStep, showToast, tourCompletedFlag])
  const prevTourStep = useCallback(() => { if (tourStep > 0) setTourStep(prev => prev - 1) }, [tourStep])
  const skipTour = useCallback(() => { setTourActive(false); localStorage.setItem('patterns-app-visited', 'true') }, [])

  // ===== Search =====
  const searchResults = searchQuery.trim() ? patterns.filter(p => {
    const q = searchQuery.toLowerCase()
    return p.name.toLowerCase().includes(q)
      || p.identify.toLowerCase().includes(q)
      || p.howToDeal.toLowerCase().includes(q)
      || p.traits.some(t => t.text.toLowerCase().includes(q))
      || p.behaviors.some(b => b.text.toLowerCase().includes(q))
  }) : []

  // ===== Quiz handlers =====
  const startQuiz = () => {
    setQuizStep(0)
    setQuizAnswers([])
    setQuizResult(null)
    setQuizCompleted(false)
    setCurrentView('quiz')
  }

  const handleQuizAnswer = (patternId: number) => {
    const newAnswers = [...quizAnswers, patternId]
    setQuizAnswers(newAnswers)
    if (quizStep < quizQuestions.length - 1) {
      setQuizStep(prev => prev + 1)
    } else {
      // Calculate result
      const counts: Record<number, number> = {}
      newAnswers.forEach(id => { counts[id] = (counts[id] || 0) + 1 })
      const maxCount = Math.max(...Object.values(counts))
      const dominantPattern = Number(Object.keys(counts).find(key => counts[Number(key)] === maxCount))
      setQuizResult(dominantPattern)
      setQuizCompleted(true)
      setQuizCompletedFlag(true)
      saveToLocalStorage('quizResult', dominantPattern)
    }
  }

  const retakeQuiz = () => {
    setQuizStep(0)
    setQuizAnswers([])
    setQuizResult(null)
    setQuizCompleted(false)
  }

  // ===== Notes handlers =====
  const addNote = () => {
    if (!noteName.trim() && !noteText.trim()) return
    const patternId = patterns[currentCard].id
    const newNote: PatternNote = {
      id: Date.now().toString(),
      name: noteName.trim(),
      note: noteText.trim(),
      createdAt: Date.now(),
    }
    setPatternNotes(prev => ({
      ...prev,
      [patternId]: [...(prev[patternId] || []), newNote],
    }))
    setNoteName('')
    setNoteText('')
  }

  const deleteNote = (patternId: number, noteId: string) => {
    setPatternNotes(prev => ({
      ...prev,
      [patternId]: (prev[patternId] || []).filter(n => n.id !== noteId),
    }))
  }

  // ===== Derived values =====
  const currentTourStep = tourSteps[tourStep]
  const pattern = patterns[currentCard]
  const quizResultPattern = quizResult ? patterns.find(p => p.id === quizResult) : null
  const comparePatternA = patterns.find(p => p.id === compareIds[0])!
  const comparePatternB = patterns.find(p => p.id === compareIds[1])!

  // Compare: find unique traits
  const traitsAOnly = comparePatternA.traits.filter(t => !comparePatternB.traits.some(tb => tb.text === t.text))
  const traitsBOnly = comparePatternB.traits.filter(t => !comparePatternA.traits.some(ta => ta.text === t.text))
  const traitsCommon = comparePatternA.traits.filter(t => comparePatternB.traits.some(tb => tb.text === t.text))

  // ===== Render =====
  return (
    <div dir="rtl" className={`min-h-screen flex flex-col safe-bottom transition-colors duration-300 ${darkMode ? 'bg-gradient-to-b from-gray-900 to-gray-950' : 'bg-gradient-to-b from-slate-50 to-slate-100'}`}>
      {/* Header */}
      <header className={`w-full shadow-lg sticky top-0 z-50 transition-colors duration-300 ${darkMode ? 'bg-gradient-to-l from-gray-800 via-gray-700 to-gray-800' : `bg-gradient-to-l ${themeGradients[colorTheme]}`} text-white py-3 px-4`}>
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 sm:w-7 sm:h-7" />
            <div className="flex flex-col">
              <h1 className="text-lg sm:text-xl font-bold leading-tight">انماط المتدربين</h1>
              <p className="text-[10px] sm:text-xs text-white/70 font-medium leading-tight">اعداد كوتش / اسامة الحلواني</p>
            </div>
          </div>
          <div className="flex items-center gap-0.5 no-print">
            {currentView !== 'cover' && (
              <Button variant="ghost" onClick={handleBack} className="text-white hover:bg-white/20 gap-1.5 h-9 px-2 text-sm">
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">الرئيسية</span>
              </Button>
            )}
            {/* Search */}
            <Button variant="ghost" onClick={() => setSearchOpen(prev => !prev)} className="text-white hover:bg-white/20 h-9 w-9 p-0" title="بحث">
              <Search className="w-5 h-5" />
            </Button>
            {/* Dark mode */}
            <Button variant="ghost" onClick={toggleDarkMode} data-tour="tour-darkmode" className="text-white hover:bg-white/20 h-9 w-9 p-0" title={darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}>
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            {/* Install App - mobile */}
            {!isStandalone && (
              <Button variant="ghost" onClick={handleInstallApp} className="text-white hover:bg-white/20 h-9 w-9 p-0 sm:hidden" title="تثبيت التطبيق">
                <Download className="w-5 h-5" />
              </Button>
            )}

            {/* Desktop icons */}
            <div className="hidden sm:flex items-center gap-0.5">
              <Button variant="ghost" className="text-white hover:bg-white/20 h-9 w-9 p-0 relative" title="المفضلة">
                <Heart className={`w-5 h-5 ${favorites.length > 0 ? 'fill-red-400 text-red-400' : ''}`} />
                {favorites.length > 0 && (
                  <span className="absolute -top-0.5 -left-0.5 bg-yellow-400 text-[8px] font-bold text-gray-900 rounded-full w-4 h-4 flex items-center justify-center">{favorites.length}</span>
                )}
              </Button>
              <Button variant="ghost" onClick={() => { setCurrentView('compare'); if (!compareUsedFlag) setCompareUsedFlag(true) }} className="text-white hover:bg-white/20 h-9 w-9 p-0" title="مقارنة">
                <Columns2 className="w-5 h-5" />
              </Button>
              <div className="relative" ref={themePickerRef}>
                <Button variant="ghost" onClick={() => setShowThemePicker(prev => !prev)} className="text-white hover:bg-white/20 h-9 w-9 p-0" title="تخصيص الألوان">
                  <Palette className="w-5 h-5" />
                </Button>
                {showThemePicker && (
                  <div className={`absolute top-full left-0 mt-2 p-3 rounded-xl shadow-2xl z-[60] ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}>
                    <p className={`text-xs font-bold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>اختر سمة الألوان</p>
                    <div className="flex items-center gap-2">
                      {Object.entries(themeGradients).map(([key, gradient]) => (
                        <button
                          key={key}
                          onClick={() => { setColorTheme(key as 'purple' | 'teal' | 'rose' | 'amber' | 'emerald'); setShowThemePicker(false); if (!themeChangedFlag) setThemeChangedFlag(true) }}
                          className={`w-8 h-8 rounded-full bg-gradient-to-l ${gradient} transition-transform hover:scale-110 ${colorTheme === key ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent scale-110' : ''}`}
                          title={key}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <Button variant="ghost" onClick={() => setShowChat(prev => !prev)} className="text-white hover:bg-white/20 h-9 w-9 p-0" title="المساعد الذكي">
                <Bot className="w-5 h-5" />
              </Button>
              <Button variant="ghost" onClick={startQuiz} className="text-white hover:bg-white/20 h-9 w-9 p-0" title="كويز">
                <Gamepad2 className="w-5 h-5" />
              </Button>
              <Button variant="ghost" onClick={() => setCurrentView('stats')} className="text-white hover:bg-white/20 h-9 w-9 p-0" title="إحصائيات">
                <BarChart3 className="w-5 h-5" />
              </Button>
              <Button variant="ghost" onClick={() => setShowAchievements(true)} className="text-white hover:bg-white/20 h-9 w-9 p-0 relative" title="إنجازاتي">
                <Trophy className="w-5 h-5" />
                {totalPoints > 0 && (
                  <span className="absolute -top-0.5 -left-0.5 bg-yellow-400 text-[8px] font-bold text-gray-900 rounded-full w-4 h-4 flex items-center justify-center">{unlockedAchievements.length}</span>
                )}
              </Button>
              <Button variant="ghost" onClick={toggleFullscreen} data-tour="tour-fullscreen" className="text-white hover:bg-white/20 h-9 w-9 p-0" title={isFullscreen ? 'الخروج من الشاشة الكاملة' : 'شاشة كاملة'}>
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </Button>
              <Button variant="ghost" onClick={startTour} className="text-white hover:bg-white/20 h-9 w-9 p-0" title="جولة إرشادية">
                <HelpCircle className="w-5 h-5" />
              </Button>
              {!isStandalone && (
                <Button variant="ghost" onClick={handleInstallApp} className="text-white hover:bg-white/20 h-9 w-9 p-0" title="تثبيت التطبيق">
                  <Download className="w-5 h-5" />
                </Button>
              )}
            </div>

            {/* Mobile dropdown */}
            <div className="sm:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-white hover:bg-white/20 h-9 w-9 p-0 relative" title="المزيد">
                    <Menu className="w-5 h-5" />
                    {totalPoints > 0 && (
                      <span className="absolute -top-0.5 -left-0.5 bg-yellow-400 text-[8px] font-bold text-gray-900 rounded-full w-4 h-4 flex items-center justify-center">{unlockedAchievements.length}</span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className={`w-56 ${darkMode ? 'bg-gray-800 border-gray-700' : ''}`}>
                  <DropdownMenuLabel className={`${darkMode ? 'text-gray-300' : ''}`}>الأدوات والميزات</DropdownMenuLabel>
                  <DropdownMenuSeparator className={darkMode ? 'bg-gray-700' : ''} />
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={() => setShowAchievements(true)}>
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span>الإنجازات</span>
                    {totalPoints > 0 && (
                      <Badge variant="outline" className="mr-auto text-[10px] border-yellow-400 text-yellow-600">{totalPoints} نقطة</Badge>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={toggleFullscreen} data-tour="tour-fullscreen">
                    {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                    <span>{isFullscreen ? 'الخروج من الشاشة الكاملة' : 'شاشة كاملة'}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={startTour}>
                    <HelpCircle className="w-4 h-4" />
                    <span>جولة إرشادية</span>
                  </DropdownMenuItem>
                  {!isStandalone && (
                    <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={handleInstallApp}>
                      <Download className="w-4 h-4 text-green-500" />
                      <span>تثبيت التطبيق</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className={darkMode ? 'bg-gray-700' : ''} />
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={() => {}}>
                    <Heart className={`w-4 h-4 ${favorites.length > 0 ? 'fill-red-400 text-red-400' : ''}`} />
                    <span>المفضلة</span>
                    {favorites.length > 0 && (
                      <Badge variant="outline" className="mr-auto text-[10px]">{favorites.length}</Badge>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={() => { setCurrentView('compare'); if (!compareUsedFlag) setCompareUsedFlag(true) }}>
                    <Columns2 className="w-4 h-4" />
                    <span>مقارنة الأنماط</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={() => setShowThemePicker(true)}>
                    <Palette className="w-4 h-4" />
                    <span>تخصيص الألوان</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className={darkMode ? 'bg-gray-700' : ''} />
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={() => setShowChat(prev => !prev)}>
                    <Bot className="w-4 h-4" />
                    <span>المساعد الذكي</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={startQuiz}>
                    <Gamepad2 className="w-4 h-4" />
                    <span>كويز نمط المتدرب</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className={`${darkMode ? 'text-gray-200 focus:bg-gray-700' : ''} gap-3 cursor-pointer`} onClick={() => setCurrentView('stats')}>
                    <BarChart3 className="w-4 h-4" />
                    <span>الإحصائيات</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="w-full bg-amber-500 text-amber-950 px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium no-print">
          <WifiOff className="w-4 h-4" />
          <span>أنت غير متصل - بعض الميزات قد لا تعمل</span>
        </div>
      )}

      {/* Install Banner */}
      {showInstallBanner && installEvent && (
        <div className={`w-full px-4 py-2 flex items-center justify-center gap-3 no-print ${darkMode ? 'bg-gray-700 text-white' : 'bg-gradient-to-l from-purple-50 to-indigo-50 text-purple-900'} border-b ${darkMode ? 'border-gray-600' : 'border-purple-200'}`}>
          <Download className="w-4 h-4" />
          <span className="text-sm font-medium">ثبّت التطبيق على جهازك</span>
          <Button size="sm" onClick={handleInstallApp} className={`bg-gradient-to-l ${themeButtonGradients[colorTheme]} text-white text-xs h-7 px-3 ${themeHoverGradients[colorTheme]}`}>
            تثبيت التطبيق
          </Button>
          <button onClick={() => setShowInstallBanner(false)} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Install Guide Modal */}
      {showInstallGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowInstallGuide(false)}>
          <div className={`w-full max-w-sm rounded-2xl shadow-2xl p-6 ${darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">\uD83D\uDCF2 تثبيت التطبيق</h3>
              <button onClick={() => setShowInstallGuide(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {isIOS ? (
              <div className="space-y-4">
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  لتثبيت التطبيق على جهاز iPhone أو iPad:
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center">1</span>
                    <div>
                      <p className="text-sm font-medium">اضغط على زر المشاركة</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>ابحث عن أيقونة المشاركة في أسفل المتصفح (مربع بسهم لأعلى ⬆️)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center">2</span>
                    <div>
                      <p className="text-sm font-medium">اختر "إضافة إلى الشاشة الرئيسية"</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>ابحث عن الخيار الذي يحتوي على أيقونة ➕ في القائمة</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-green-500 text-white text-sm font-bold flex items-center justify-center">3</span>
                    <div>
                      <p className="text-sm font-medium">اضغط "إضافة"</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>سيظهر التطبيق على شاشتك الرئيسية كأي تطبيق آخر 🎉</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  لتثبيت التطبيق على جهازك:
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center">1</span>
                    <div>
                      <p className="text-sm font-medium">افتح قائمة المتصفح</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>اضغط على ⋮ (ثلاث نقاط) في أعلى المتصفح على Android أو الزر في أعلى اليمين على الكمبيوتر</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center">2</span>
                    <div>
                      <p className="text-sm font-medium">اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>قد يظهر الخيار باسم "Install app" أو "Add to Home Screen"</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-green-500 text-white text-sm font-bold flex items-center justify-center">3</span>
                    <div>
                      <p className="text-sm font-medium">أكّد التثبيت</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>سيتم تثبيت التطبيق على جهازك ويمكنك الوصول إليه مباشرة 🎉</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div className={`mt-5 p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                💡 <strong>نصيحة:</strong> التطبيق يعمل بدون إنترنت بعد التثبيت! يمكنك استخدامه في أي وقت وأي مكان.
              </p>
            </div>
            <Button onClick={() => setShowInstallGuide(false)} className={`w-full mt-4 bg-gradient-to-l ${themeButtonGradients[colorTheme]} text-white ${themeHoverGradients[colorTheme]}`}>
              فهمت ✓
            </Button>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div className={`sticky top-[56px] z-40 border-b ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-lg no-print`}>
          <div className="max-w-2xl mx-auto px-3 sm:px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في الأنماط والخصائص والسلوكيات..."
                  className={`pr-9 pl-9 h-10 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-400' : 'bg-gray-50'}`}
                  autoFocus
                />
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(''); setSearchOpen(false) }} className="absolute left-3 top-1/2 -translate-y-1/2">
                    <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>
            </div>
            {searchQuery.trim() && searchResults.length > 0 && (
              <div className={`mt-2 rounded-lg border max-h-60 overflow-y-auto custom-scroll ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                {searchResults.map(p => (
                  <button key={p.id} onClick={() => { setCurrentView('cards'); setCurrentCard(p.id - 1); setSearchOpen(false); setSearchQuery('') }}
                    className={`w-full text-right px-3 py-2.5 flex items-center gap-2 border-b last:border-b-0 transition-colors ${darkMode ? 'hover:bg-gray-600 border-gray-600' : 'hover:bg-purple-50 border-gray-100'}`}>
                    <img src={p.image} alt={p.name} className="w-8 h-8 rounded-full object-cover border" />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{highlightText(p.name, searchQuery, darkMode)}</p>
                      <p className={`text-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{highlightText(p.identify.substring(0, 60) + '...', searchQuery, darkMode)}</p>
                    </div>
                    <Badge variant="outline" className={`${p.borderColor} text-[10px]`}>{p.traits.length} خصائص</Badge>
                  </button>
                ))}
              </div>
            )}
            {searchQuery.trim() && searchResults.length === 0 && (
              <p className={`text-center text-sm py-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>لا توجد نتائج لـ &quot;{searchQuery}&quot;</p>
            )}
          </div>
        </div>
      )}

      {/* Mobile Theme Picker Overlay */}
      {showThemePicker && (
        <div className={`sm:hidden sticky top-[56px] z-40 border-b ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-lg no-print`}>
          <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
            <p className={`text-xs font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>اختر سمة الألوان</p>
            <div className="flex items-center gap-2">
              {Object.entries(themeGradients).map(([key, gradient]) => (
                <button
                  key={key}
                  onClick={() => { setColorTheme(key as 'purple' | 'teal' | 'rose' | 'amber' | 'emerald'); setShowThemePicker(false); if (!themeChangedFlag) setThemeChangedFlag(true) }}
                  className={`w-8 h-8 rounded-full bg-gradient-to-l ${gradient} transition-transform hover:scale-110 ${colorTheme === key ? 'ring-2 ring-offset-2 ring-purple-400 ring-offset-transparent scale-110' : ''}`}
                  title={key}
                />
              ))}
            </div>
            <button onClick={() => setShowThemePicker(false)} className="mr-auto">
              <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 overflow-x-hidden">
        {currentView === 'cover' ? (
          /* ===== Cover Page ===== */
          <div className="flex flex-col items-center justify-center gap-6 sm:gap-8 py-4">
            <div className="text-center space-y-3">
              <div className={`inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br ${themeButtonGradients[colorTheme]} shadow-xl mb-2`}>
                <Users className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h2 className={`text-3xl sm:text-5xl font-extrabold bg-gradient-to-l ${themeGradients[colorTheme]} bg-clip-text text-transparent leading-tight`}>
                انماط المتدربين
              </h2>
              <p className={`text-sm sm:text-lg px-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                اكتشف الانماط التسعة للمتدربين في الجلسات التدريبية
              </p>
              <p className={`text-sm sm:text-base ${themeColors[colorTheme].text} dark:text-purple-400 font-semibold`}>
                اعداد كوتش / اسامة الحلواني
              </p>
            </div>

            {/* Cover Search */}
            <div className="w-full max-w-sm">
              <div className="relative">
                <Search className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchOpen(true)}
                  placeholder="ابحث في الأنماط..."
                  className={`pr-9 h-10 ${darkMode ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400' : 'bg-white/80'}`}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute left-3 top-1/2 -translate-y-1/2">
                    <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>
            </div>

            {/* Cover grid or search results */}
            {!searchQuery.trim() ? (
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 w-full max-w-xs sm:max-w-sm">
                {coverImages.map((img, index) => (
                  <div key={index} className={`relative aspect-square rounded-lg sm:rounded-xl overflow-hidden shadow-md border-2 active:scale-95 transition-transform cursor-pointer ${darkMode ? 'border-gray-700' : 'border-white/60'}`}
                    onClick={() => { setCurrentView('cards'); setCurrentCard(index); setExpandedSections({ identify: true, traits: true, behaviors: true, deal: true, notes: false }) }}>
                    <img src={img} alt={patterns[index].name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-0.5 right-0.5 left-0.5">
                      <p className="text-white text-[9px] sm:text-xs font-bold text-center drop-shadow-lg leading-tight">
                        {patterns[index].name}
                      </p>
                    </div>
                    {viewedPatterns.includes(patterns[index].id) && (
                      <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                    {favorites.includes(patterns[index].id) && (
                      <div className="absolute top-1 right-1">
                        <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400 drop-shadow" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-full max-w-sm space-y-2">
                {searchResults.length > 0 ? searchResults.map(p => (
                  <button key={p.id} onClick={() => { setCurrentView('cards'); setCurrentCard(p.id - 1); setSearchQuery('') }}
                    className={`w-full text-right px-3 py-2.5 flex items-center gap-2 rounded-lg border transition-colors ${darkMode ? 'bg-gray-800 hover:bg-gray-700 border-gray-700' : 'bg-white hover:bg-purple-50 border-gray-200'}`}>
                    <img src={p.image} alt={p.name} className="w-10 h-10 rounded-full object-cover border" />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{highlightText(p.name, searchQuery, darkMode)}</p>
                      <p className={`text-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{highlightText(p.identify.substring(0, 50) + '...', searchQuery, darkMode)}</p>
                    </div>
                  </button>
                )) : (
                  <p className={`text-center text-sm py-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>لا توجد نتائج</p>
                )}
              </div>
            )}

            <Button data-tour="tour-discover" onClick={handleDiscover} size="lg" className={`mt-2 bg-gradient-to-l ${themeButtonGradients[colorTheme]} text-white px-8 sm:px-10 py-5 sm:py-6 text-lg sm:text-xl font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 active:scale-95 gap-2 ${themeHoverGradients[colorTheme]}`}>
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
              اكتشف الانماط
            </Button>

            {/* Action buttons row */}
            <div className="flex items-center gap-3 flex-wrap justify-center no-print">
              <Button onClick={startQuiz} variant="outline" className={`gap-2 px-4 py-3 h-auto rounded-xl font-bold text-sm ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : `border-purple-300 ${themeColors[colorTheme].text} hover:bg-purple-50`}`}>
                <Gamepad2 className="w-4 h-4" />
                كويز 🎮
              </Button>
              <Button onClick={() => setCurrentView('stats')} variant="outline" className={`gap-2 px-4 py-3 h-auto rounded-xl font-bold text-sm ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : `border-purple-300 ${themeColors[colorTheme].text} hover:bg-purple-50`}`}>
                <BarChart3 className="w-4 h-4" />
                إحصائيات 📊
              </Button>
              <Button onClick={() => setShowAchievements(true)} variant="outline" className={`gap-2 px-4 py-3 h-auto rounded-xl font-bold text-sm ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : `border-purple-300 ${themeColors[colorTheme].text} hover:bg-purple-50`}`}>
                <Trophy className="w-4 h-4" />
                إنجازاتي 🏆
              </Button>
              <Button onClick={() => { setCurrentView('compare'); if (!compareUsedFlag) setCompareUsedFlag(true) }} variant="outline" className={`gap-2 px-4 py-3 h-auto rounded-xl font-bold text-sm ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : `border-purple-300 ${themeColors[colorTheme].text} hover:bg-purple-50`}`}>
                <Columns2 className="w-4 h-4" />
                مقارنة 📋
              </Button>
              <Button variant="outline" className={`gap-2 px-4 py-3 h-auto rounded-xl font-bold text-sm ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : `border-purple-300 ${themeColors[colorTheme].text} hover:bg-purple-50`}`}>
                <Heart className="w-4 h-4" />
                المفضلة 🔖
              </Button>
            </div>

            {/* Quiz result preview */}
            {quizResult && (
              <div className={`rounded-xl p-4 text-center border-2 ${quizResultPattern?.borderColor} ${darkMode ? 'bg-gray-800/80' : 'bg-white'} shadow-lg`}>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>نتيجة آخر كويز</p>
                <p className={`text-lg font-bold mt-1 ${quizResultPattern?.colorDark} ${quizResultPattern?.colorDarkDark}`}>{quizResultPattern?.name}</p>
                <Button variant="link" size="sm" onClick={startQuiz} className={`${themeColors[colorTheme].text} mt-1`}>أعد الكويز</Button>
              </div>
            )}
          </div>
        ) : currentView === 'quiz' ? (
          /* ===== Quiz Page ===== */
          <div className="flex flex-col items-center gap-6 py-4">
            {!quizCompleted ? (
              <>
                <div className="text-center space-y-2">
                  <h2 className={`text-2xl sm:text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>🎮 كويز نمط المتدرب</h2>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>أجب عن الأسئلة لاكتشاف نمطك كمتعلم</p>
                </div>
                {/* Progress */}
                <div className="w-full max-w-md">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>السؤال {quizStep + 1} من {quizQuestions.length}</span>
                    <span className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{Math.round(((quizStep + 1) / quizQuestions.length) * 100)}%</span>
                  </div>
                  <Progress value={((quizStep + 1) / quizQuestions.length) * 100} className="h-3" />
                </div>
                {/* Question */}
                <Card className={`w-full max-w-md border-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'border-purple-200'}`}>
                  <CardHeader className={`bg-gradient-to-l ${themeButtonGradients[colorTheme]} text-white p-4`}>
                    <h3 className="text-lg sm:text-xl font-bold leading-relaxed">{quizQuestions[quizStep].question}</h3>
                  </CardHeader>
                  <CardContent className="p-4 space-y-2.5">
                    {quizQuestions[quizStep].options.map((option, idx) => (
                      <button key={idx} onClick={() => handleQuizAnswer(option.patternId)}
                        className={`w-full text-right px-4 py-3 rounded-xl border-2 font-medium text-sm transition-all active:scale-[0.98] ${darkMode ? 'border-gray-600 hover:border-purple-400 hover:bg-purple-900/30 text-gray-200' : 'border-gray-200 hover:border-purple-400 hover:bg-purple-50 text-gray-700'}`}>
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-bold ml-2">{String.fromCharCode(1571 + idx)}</span>
                        {option.text}
                      </button>
                    ))}
                  </CardContent>
                </Card>
              </>
            ) : (
              /* Quiz Result */
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="text-center space-y-2">
                  <div className="text-5xl mb-2">🎉</div>
                  <h2 className={`text-2xl sm:text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>نتيجتك</h2>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>نمطك كمتعلم هو</p>
                </div>
                {quizResultPattern && (
                  <Card className={`w-full max-w-sm border-2 ${quizResultPattern.borderColor} overflow-hidden`}>
                    <CardHeader className={`bg-gradient-to-l ${quizResultPattern.color} text-white p-4`}>
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/50">
                          <img src={quizResultPattern.image} alt={quizResultPattern.name} className="w-full h-full object-cover" />
                        </div>
                        <h3 className="text-xl font-bold">{quizResultPattern.name}</h3>
                      </div>
                    </CardHeader>
                    <CardContent className={`p-4 space-y-3 ${darkMode ? 'bg-gray-800/90' : ''}`}>
                      <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{quizResultPattern.identify}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {quizResultPattern.traits.slice(0, 4).map((t, i) => (
                          <Badge key={i} variant="outline" className={`${quizResultPattern.borderColor} ${quizResultPattern.colorDark} ${quizResultPattern.colorDarkDark} text-xs`}>{t.text}</Badge>
                        ))}
                      </div>
                      <Button onClick={() => { setCurrentView('cards'); setCurrentCard(quizResultPattern.id - 1); setExpandedSections({ identify: true, traits: true, behaviors: true, deal: true, notes: false }) }}
                        className={`w-full bg-gradient-to-l ${themeButtonGradients[colorTheme]} text-white gap-2`}>
                        عرض التفاصيل
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                )}
                <Button variant="outline" onClick={retakeQuiz} className={`gap-2 ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}`}>
                  <RotateCcw className="w-4 h-4" />
                  أعد الكويز
                </Button>
              </div>
            )}
            <Button variant="ghost" onClick={handleBack} className={`gap-2 ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
              <ArrowLeft className="w-4 h-4" />
              العودة للرئيسية
            </Button>
          </div>
        ) : currentView === 'stats' ? (

          /* ===== Statistics Dashboard ===== */
          <div className="flex flex-col gap-6 py-4">
            <div className="text-center space-y-2">
              <h2 className={`text-2xl sm:text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>📊 لوحة الإحصائيات</h2>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>إحصائيات شاملة عن الأنماط واستخدامك للتطبيق</p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <Eye className="w-5 h-5 mx-auto text-purple-500 mb-1" />
                <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{viewedPatterns.length}</p>
                <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>أنماط مشاهدة</p>
              </div>
              <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <Trophy className="w-5 h-5 mx-auto text-yellow-500 mb-1" />
                <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{totalPoints}</p>
                <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>نقطة</p>
              </div>
              <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <Gamepad2 className="w-5 h-5 mx-auto text-green-500 mb-1" />
                <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{quizResult ? 1 : 0}</p>
                <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>كويز مكتمل</p>
              </div>
              <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <PenLine className="w-5 h-5 mx-auto text-blue-500 mb-1" />
                <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{Object.values(patternNotes).reduce((a, b) => a + b.length, 0)}</p>
                <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>ملاحظة</p>
              </div>
            </div>

            {/* Traits per pattern chart */}
            <Card className={`border ${darkMode ? 'bg-gray-800 border-gray-700' : 'border-gray-200'}`}>
              <CardHeader className="pb-2">
                <h3 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>📋 عدد الخصائص لكل نمط</h3>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {patterns.map(p => {
                  const maxTraits = Math.max(...patterns.map(pp => pp.traits.length))
                  return (
                    <div key={p.id} className="flex items-center gap-2">
                      <span className={`text-xs font-medium w-24 sm:w-32 truncate ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{p.name}</span>
                      <div className={`flex-1 h-6 rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                        <div className={`h-full bg-gradient-to-l ${p.color} rounded-full flex items-center justify-end px-2 transition-all duration-700`} style={{ width: `${(p.traits.length / maxTraits) * 100}%` }}>
                          <span className="text-white text-[10px] font-bold">{p.traits.length}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            {/* Behaviors per pattern chart */}
            <Card className={`border ${darkMode ? 'bg-gray-800 border-gray-700' : 'border-gray-200'}`}>
              <CardHeader className="pb-2">
                <h3 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>🧠 عدد السلوكيات لكل نمط</h3>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {patterns.map(p => {
                  const maxBehaviors = Math.max(...patterns.map(pp => pp.behaviors.length))
                  return (
                    <div key={p.id} className="flex items-center gap-2">
                      <span className={`text-xs font-medium w-24 sm:w-32 truncate ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{p.name}</span>
                      <div className={`flex-1 h-6 rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                        <div className={`h-full bg-gradient-to-l ${p.color} rounded-full flex items-center justify-end px-2 transition-all duration-700`} style={{ width: `${(p.behaviors.length / maxBehaviors) * 100}%` }}>
                          <span className="text-white text-[10px] font-bold">{p.behaviors.length}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            {/* Patterns viewed */}
            <Card className={`border ${darkMode ? 'bg-gray-800 border-gray-700' : 'border-gray-200'}`}>
              <CardHeader className="pb-2">
                <h3 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>👁️ الأنماط التي شاهدتها</h3>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2">
                  {patterns.map(p => (
                    <div key={p.id} className={`rounded-lg p-2 text-center border transition-all ${viewedPatterns.includes(p.id)
                      ? `${p.colorLight} ${p.colorLightDark} ${p.borderColor} opacity-100`
                      : `${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} opacity-40`
                    }`}>
                      <p className={`text-xs font-bold truncate ${viewedPatterns.includes(p.id) ? `${p.colorDark} ${p.colorDarkDark}` : darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{p.name}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3">
                  <div className="flex justify-between mb-1">
                    <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>التقدم</span>
                    <span className={`text-xs font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{viewedPatterns.length}/9</span>
                  </div>
                  <Progress value={(viewedPatterns.length / 9) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Quiz result */}
            {quizResult && quizResultPattern && (
              <Card className={`border ${darkMode ? 'bg-gray-800 border-gray-700' : 'border-gray-200'}`}>
                <CardHeader className="pb-2">
                  <h3 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>🎮 نتيجة الكويز</h3>
                </CardHeader>
                <CardContent>
                  <div className={`flex items-center gap-3 p-3 rounded-xl ${quizResultPattern.colorLight} ${quizResultPattern.colorLightDark} border ${quizResultPattern.borderColor}/30`}>
                    <img src={quizResultPattern.image} alt={quizResultPattern.name} className="w-12 h-12 rounded-full object-cover border-2" />
                    <div>
                      <p className={`font-bold ${quizResultPattern.colorDark} ${quizResultPattern.colorDarkDark}`}>{quizResultPattern.name}</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>النمط الغالب عليك</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Button variant="ghost" onClick={handleBack} className={`gap-2 self-center ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
              <ArrowLeft className="w-4 h-4" />
              العودة للرئيسية
            </Button>
          </div>
        ) : currentView === 'compare' ? (
          /* ===== Compare View ===== */
          <div className="flex flex-col gap-4 py-4">
            <div className="text-center space-y-2">
              <h2 className={`text-2xl sm:text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>📋 مقارنة الأنماط</h2>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>قارن بين نمطين جنبًا إلى جنب</p>
            </div>

            {/* Pattern selectors */}
            <div className="flex items-center gap-3 justify-center flex-wrap">
              <select
                value={compareIds[0]}
                onChange={(e) => setCompareIds([Number(e.target.value), compareIds[1]])}
                className={`rounded-lg border px-3 py-2 text-sm font-medium ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              >
                {patterns.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <span className={`text-lg font-bold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>vs</span>
              <select
                value={compareIds[1]}
                onChange={(e) => setCompareIds([compareIds[0], Number(e.target.value)])}
                className={`rounded-lg border px-3 py-2 text-sm font-medium ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              >
                {patterns.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            {/* Comparison columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Pattern A */}
              <Card className={`overflow-hidden border-2 ${comparePatternA.borderColor} ${darkMode ? 'bg-gray-800/90' : ''}`}>
                <CardHeader className={`bg-gradient-to-l ${comparePatternA.color} text-white p-3`}>
                  <div className="flex items-center gap-3">
                    <img src={comparePatternA.image} alt={comparePatternA.name} className="w-12 h-12 rounded-full object-cover border-2 border-white/50" />
                    <h3 className="text-lg font-bold">{comparePatternA.name}</h3>
                  </div>
                </CardHeader>
                <CardContent className={`p-3 space-y-3 ${darkMode ? 'bg-gray-800/90' : ''}`}>
                  <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{comparePatternA.identify}</p>
                  <div>
                    <p className={`text-xs font-bold mb-1.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>الخصائص:</p>
                    <div className="flex flex-wrap gap-1">
                      {comparePatternA.traits.map((t, i) => {
                        const isUnique = traitsAOnly.some(ut => ut.text === t.text)
                        return (
                          <Badge key={i} variant="outline" className={`${isUnique ? 'font-bold ring-2 ring-red-300' : ''} ${comparePatternA.borderColor} ${comparePatternA.colorDark} ${comparePatternA.colorDarkDark} ${darkMode ? 'bg-gray-800' : 'bg-white'} text-xs`}>
                            {isUnique && '★ '}{t.text}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                  <div>
                    <p className={`text-xs font-bold mb-1.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>السلوكيات:</p>
                    <ul className="space-y-1">
                      {comparePatternA.behaviors.map((b, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className={`mt-1.5 w-1.5 h-1.5 rounded-full bg-gradient-to-r ${comparePatternA.color} flex-shrink-0`} />
                          <span className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{b.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className={`text-xs font-bold mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>كيف تتعامل معه:</p>
                    <p className={`text-xs leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{comparePatternA.howToDeal}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Pattern B */}
              <Card className={`overflow-hidden border-2 ${comparePatternB.borderColor} ${darkMode ? 'bg-gray-800/90' : ''}`}>
                <CardHeader className={`bg-gradient-to-l ${comparePatternB.color} text-white p-3`}>
                  <div className="flex items-center gap-3">
                    <img src={comparePatternB.image} alt={comparePatternB.name} className="w-12 h-12 rounded-full object-cover border-2 border-white/50" />
                    <h3 className="text-lg font-bold">{comparePatternB.name}</h3>
                  </div>
                </CardHeader>
                <CardContent className={`p-3 space-y-3 ${darkMode ? 'bg-gray-800/90' : ''}`}>
                  <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{comparePatternB.identify}</p>
                  <div>
                    <p className={`text-xs font-bold mb-1.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>الخصائص:</p>
                    <div className="flex flex-wrap gap-1">
                      {comparePatternB.traits.map((t, i) => {
                        const isUnique = traitsBOnly.some(ut => ut.text === t.text)
                        return (
                          <Badge key={i} variant="outline" className={`${isUnique ? 'font-bold ring-2 ring-red-300' : ''} ${comparePatternB.borderColor} ${comparePatternB.colorDark} ${comparePatternB.colorDarkDark} ${darkMode ? 'bg-gray-800' : 'bg-white'} text-xs`}>
                            {isUnique && '★ '}{t.text}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                  <div>
                    <p className={`text-xs font-bold mb-1.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>السلوكيات:</p>
                    <ul className="space-y-1">
                      {comparePatternB.behaviors.map((b, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className={`mt-1.5 w-1.5 h-1.5 rounded-full bg-gradient-to-r ${comparePatternB.color} flex-shrink-0`} />
                          <span className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{b.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className={`text-xs font-bold mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>كيف تتعامل معه:</p>
                    <p className={`text-xs leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{comparePatternB.howToDeal}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Common traits info */}
            {traitsCommon.length > 0 && (
              <Card className={`border ${darkMode ? 'bg-gray-800 border-gray-700' : 'border-gray-200'}`}>
                <CardHeader className="pb-2">
                  <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>🔗 خصائص مشتركة ({traitsCommon.length})</h3>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    {traitsCommon.map((t, i) => (
                      <Badge key={i} variant="outline" className={`border-green-400 text-green-700 dark:text-green-300 ${darkMode ? 'bg-gray-700' : 'bg-green-50'} text-xs`}>
                        {t.text}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Button variant="ghost" onClick={handleBack} className={`gap-2 self-center ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
              <ArrowLeft className="w-4 h-4" />
              العودة للرئيسية
            </Button>
          </div>
        ) : (

          /* ===== Cards Section ===== */
          <div ref={cardTopRef} className="flex flex-col gap-4" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            {/* Progress Bar */}
            <div className="flex items-center gap-2 px-1 no-print">
              <div className={`flex-1 h-2 rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <div className={`h-full bg-gradient-to-l ${themeButtonGradients[colorTheme]} rounded-full transition-all duration-500 ease-out`} style={{ width: `${((currentCard + 1) / patterns.length) * 100}%` }} />
              </div>
              <span className={`text-xs font-medium whitespace-nowrap ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {currentCard + 1}/{patterns.length}
              </span>
            </div>

            {/* Dots */}
            <div className="flex items-center justify-center gap-1.5 -mt-1 no-print">
              {patterns.map((_, index) => (
                <button key={index} onClick={() => animateToCard(index)} className={`rounded-full transition-all duration-300 active:scale-90 ${index === currentCard ? `w-6 h-2.5 ${themeColors[colorTheme].bg}` : `w-2.5 h-2.5 ${darkMode ? 'bg-gray-600' : 'bg-gray-300'}`}`} />
              ))}
            </div>

            {/* Pattern Card */}
            <div className={`transition-all duration-300 ease-in-out ${cardVisible ? 'opacity-100 translate-y-0' : direction === 'next' ? 'opacity-0 translate-y-4' : 'opacity-0 -translate-y-4'}`}>
              <Card data-print-card className={`overflow-hidden border-2 ${pattern.borderColor} shadow-lg ${darkMode ? 'bg-gray-800/90 border-gray-600' : ''}`}>
                {/* Card Header */}
                <CardHeader className={`bg-gradient-to-l ${pattern.color} text-white p-3 sm:p-5`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-white/50 shadow-lg flex-shrink-0">
                      <img src={pattern.image} alt={pattern.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl sm:text-2xl font-bold leading-tight">{pattern.name}</h3>
                      <p className="text-white/80 text-xs sm:text-sm mt-0.5">النمط {pattern.id} من {patterns.length}</p>
                    </div>
                    {/* Favorite + TTS + Share + Print buttons in header */}
                    <div className="flex items-center gap-1 no-print">
                      <Button variant="ghost" onClick={() => toggleFavorite(pattern.id)} className="text-white hover:bg-white/20 h-9 w-9 p-0" title={favorites.includes(pattern.id) ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}>
                        <Heart className={`w-5 h-5 ${favorites.includes(pattern.id) ? 'fill-red-400 text-red-400' : ''}`} />
                      </Button>
                      <Button variant="ghost" onClick={handleSpeak} disabled={isTTSLoading} data-tour="tour-tts" className="text-white hover:bg-white/20 h-9 w-9 p-0" title="استماع بالعربية">
                        {isTTSLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : isPlaying ? <Square className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                      </Button>
                      <Button variant="ghost" onClick={handleShare} data-tour="tour-share" className="text-white hover:bg-white/20 h-9 w-9 p-0" title="مشاركة">
                        <Share2 className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" onClick={handlePrint} data-tour="tour-print" className="text-white hover:bg-white/20 h-9 w-9 p-0" title="طباعة">
                        <Printer className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className={`p-3 sm:p-5 space-y-3 sm:space-y-4 ${darkMode ? 'bg-gray-800/90' : ''}`}>
                  {/* How to Identify */}
                  <section data-tour="tour-sections" className={`${pattern.colorLight} ${pattern.colorLightDark} rounded-lg sm:rounded-xl p-3 sm:p-4 border ${pattern.borderColor}/30`}>
                    <button className="flex items-center gap-2 w-full text-right" onClick={() => toggleSection('identify')}>
                      <Eye className={`w-4 h-4 sm:w-5 sm:h-5 ${pattern.colorDark} ${pattern.colorDarkDark} flex-shrink-0`} />
                      <h4 className={`font-bold text-base sm:text-lg ${pattern.colorDark} ${pattern.colorDarkDark} flex-1`}>كيف تتعرف عليه؟</h4>
                      <ChevronLeft className={`w-4 h-4 ${pattern.colorDark} ${pattern.colorDarkDark} transition-transform duration-300 ${expandedSections.identify ? '-rotate-90' : 'rotate-90'}`} />
                    </button>
                    {expandedSections.identify && (
                      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} leading-relaxed text-sm sm:text-base mt-2`}>{pattern.identify}</p>
                    )}
                  </section>

                  {/* Traits */}
                  <section className={`${pattern.colorLight} ${pattern.colorLightDark} rounded-lg sm:rounded-xl p-3 sm:p-4 border ${pattern.borderColor}/30`}>
                    <button className="flex items-center gap-2 w-full text-right" onClick={() => toggleSection('traits')}>
                      <ListChecks className={`w-4 h-4 sm:w-5 sm:h-5 ${pattern.colorDark} ${pattern.colorDarkDark} flex-shrink-0`} />
                      <h4 className={`font-bold text-base sm:text-lg ${pattern.colorDark} ${pattern.colorDarkDark} flex-1`}>خصائصه</h4>
                      <ChevronLeft className={`w-4 h-4 ${pattern.colorDark} ${pattern.colorDarkDark} transition-transform duration-300 ${expandedSections.traits ? '-rotate-90' : 'rotate-90'}`} />
                    </button>
                    {expandedSections.traits && (
                      <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-2">
                        {pattern.traits.map((trait, index) => (
                          <Badge key={index} variant="outline" className={`${pattern.borderColor} ${pattern.colorDark} ${pattern.colorDarkDark} ${darkMode ? 'bg-gray-800' : 'bg-white'} text-xs sm:text-sm py-0.5 sm:py-1 px-2 sm:px-3`}>
                            {trait.text}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Behaviors */}
                  <section className={`${pattern.colorLight} ${pattern.colorLightDark} rounded-lg sm:rounded-xl p-3 sm:p-4 border ${pattern.borderColor}/30`}>
                    <button className="flex items-center gap-2 w-full text-right" onClick={() => toggleSection('behaviors')}>
                      <Brain className={`w-4 h-4 sm:w-5 sm:h-5 ${pattern.colorDark} ${pattern.colorDarkDark} flex-shrink-0`} />
                      <h4 className={`font-bold text-base sm:text-lg ${pattern.colorDark} ${pattern.colorDarkDark} flex-1`}>سلوكه</h4>
                      <ChevronLeft className={`w-4 h-4 ${pattern.colorDark} ${pattern.colorDarkDark} transition-transform duration-300 ${expandedSections.behaviors ? '-rotate-90' : 'rotate-90'}`} />
                    </button>
                    {expandedSections.behaviors && (
                      <ul className="space-y-1.5 sm:space-y-2 mt-2">
                        {pattern.behaviors.map((behavior, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className={`mt-1.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gradient-to-r ${pattern.color} flex-shrink-0`} />
                            <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} text-sm sm:text-base`}>{behavior.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  {/* How to Deal */}
                  <section className={`${pattern.colorLight} ${pattern.colorLightDark} rounded-lg sm:rounded-xl p-3 sm:p-4 border ${pattern.borderColor}/30`}>
                    <button className="flex items-center gap-2 w-full text-right" onClick={() => toggleSection('deal')}>
                      <Handshake className={`w-4 h-4 sm:w-5 sm:h-5 ${pattern.colorDark} ${pattern.colorDarkDark} flex-shrink-0`} />
                      <h4 className={`font-bold text-base sm:text-lg ${pattern.colorDark} ${pattern.colorDarkDark} flex-1`}>كيف تتعامل معه؟</h4>
                      <ChevronLeft className={`w-4 h-4 ${pattern.colorDark} ${pattern.colorDarkDark} transition-transform duration-300 ${expandedSections.deal ? '-rotate-90' : 'rotate-90'}`} />
                    </button>
                    {expandedSections.deal && (
                      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} leading-relaxed text-sm sm:text-base mt-2`}>{pattern.howToDeal}</p>
                    )}
                  </section>

                  {/* Personal Notes Section */}
                  <section className={`${pattern.colorLight} ${pattern.colorLightDark} rounded-lg sm:rounded-xl p-3 sm:p-4 border ${pattern.borderColor}/30`}>
                    <button className="flex items-center gap-2 w-full text-right" onClick={() => toggleSection('notes')}>
                      <PenLine className={`w-4 h-4 sm:w-5 sm:h-5 ${pattern.colorDark} ${pattern.colorDarkDark} flex-shrink-0`} />
                      <h4 className={`font-bold text-base sm:text-lg ${pattern.colorDark} ${pattern.colorDarkDark} flex-1`}>
                        📝 ملاحظاتي{patternNotes[pattern.id]?.length ? ` (${patternNotes[pattern.id].length})` : ''}
                      </h4>
                      <ChevronLeft className={`w-4 h-4 ${pattern.colorDark} ${pattern.colorDarkDark} transition-transform duration-300 ${expandedSections.notes ? '-rotate-90' : 'rotate-90'}`} />
                    </button>
                    {expandedSections.notes && (
                      <div className="mt-3 space-y-3">
                        {/* Add note form */}
                        <div className="space-y-2 no-print">
                          <Input
                            value={noteName}
                            onChange={(e) => setNoteName(e.target.value)}
                            placeholder="اسم المتدرب (اختياري)"
                            className={`h-9 text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-400' : 'bg-white'}`}
                          />
                          <Textarea
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            placeholder="ملاحظتك..."
                            className={`text-sm min-h-[60px] ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-400' : 'bg-white'}`}
                            rows={2}
                          />
                          <Button onClick={addNote} size="sm" disabled={!noteName.trim() && !noteText.trim()} className={`gap-1 bg-gradient-to-l ${pattern.color} text-white hover:opacity-90`}>
                            <Plus className="w-3.5 h-3.5" />
                            إضافة
                          </Button>
                        </div>
                        {/* Existing notes */}
                        {patternNotes[pattern.id]?.length > 0 && (
                          <div className="space-y-2 max-h-48 overflow-y-auto custom-scroll">
                            {patternNotes[pattern.id].map(note => (
                              <div key={note.id} className={`rounded-lg p-2.5 border ${darkMode ? 'bg-gray-700/50 border-gray-600' : 'bg-white border-gray-200'}`}>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1 min-w-0">
                                    {note.name && <p className={`text-xs font-bold ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>👤 {note.name}</p>}
                                    {note.note && <p className={`text-xs mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{note.note}</p>}
                                    <p className={`text-[10px] mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{new Date(note.createdAt).toLocaleDateString('ar-SA')}</p>
                                  </div>
                                  <button onClick={() => deleteNote(pattern.id, note.id)} className="no-print p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-400 hover:text-red-600 transition-colors">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {(!patternNotes[pattern.id] || patternNotes[pattern.id].length === 0) && (
                          <p className={`text-xs text-center py-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>لا توجد ملاحظات بعد</p>
                        )}
                      </div>
                    )}
                  </section>
                </CardContent>
              </Card>
            </div>

            {/* Navigation Buttons */}
            <div data-tour="tour-nav" className="flex items-center justify-between gap-2 mt-1 mb-2 pb-2 no-print">
              <Button onClick={handlePrev} disabled={currentCard === 0 || isAnimating} variant="outline" className={`gap-1.5 px-4 sm:px-6 h-12 text-sm sm:text-base disabled:opacity-40 flex-1 max-w-[180px] ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}`}>
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                السابق
              </Button>
              {currentCard < patterns.length - 1 ? (
                <Button onClick={handleNext} disabled={isAnimating} className={`gap-1.5 px-4 sm:px-6 h-12 text-sm sm:text-base bg-gradient-to-l ${pattern.color} hover:opacity-90 text-white shadow-lg flex-1 max-w-[180px]`}>
                  التالي
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              ) : (
                <Button onClick={handleBack} className="gap-1.5 px-4 sm:px-6 h-12 text-sm sm:text-base bg-gradient-to-l from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg flex-1 max-w-[180px]">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                  الرئيسية
                </Button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={`w-full py-3 px-4 mt-auto transition-colors duration-300 ${darkMode ? 'bg-gradient-to-l from-gray-800 via-gray-700 to-gray-800' : `bg-gradient-to-l ${themeGradients[colorTheme]}`} text-white`}>
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs sm:text-sm font-medium">
            جميع الحقوق محفوظة © Power Wings 2026
          </p>
        </div>
      </footer>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className={`flex items-center gap-2 px-5 py-3 rounded-xl shadow-2xl ${darkMode ? 'bg-gray-800 text-white' : 'bg-gray-900 text-white'}`}>
            <Check className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium">{toast}</span>
          </div>
        </div>
      )}

      {/* ===== AI Chatbot Panel ===== */}
      {showChat && (
        <div className={`fixed bottom-4 left-4 z-[150] w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl shadow-2xl overflow-hidden flex flex-col ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}
          style={{ height: 'min(480px, calc(100vh - 120px))' }}>
          {/* Chat header */}
          <div className={`bg-gradient-to-l ${themeGradients[colorTheme]} text-white p-3 flex items-center justify-between flex-shrink-0`}>
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <h3 className="font-bold text-sm">المساعد الذكي 🤖</h3>
            </div>
            <button onClick={() => setShowChat(false)} className="text-white/70 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          {/* Chat messages */}
          <div ref={chatMessagesRef} className="flex-1 overflow-y-auto p-3 space-y-3 custom-scroll">
            {/* System message */}
            {chatMessages.length === 0 && (
              <div className={`text-center py-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-xs">مرحباً! أنا مساعدك الذكي. اسألني عن أي نمط من أنماط المتدربين! 🎓</p>
              </div>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? `${darkMode ? 'bg-gray-700 text-gray-200' : 'bg-purple-100 text-purple-900'} rounded-br-sm`
                    : `${darkMode ? 'bg-gray-600 text-gray-100' : 'bg-gray-100 text-gray-800'} rounded-bl-sm`
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-end">
                <div className={`${darkMode ? 'bg-gray-600 text-gray-100' : 'bg-gray-100 text-gray-800'} rounded-2xl rounded-bl-sm px-4 py-3`}>
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
          {/* Chat input */}
          <div className={`p-2 border-t flex items-center gap-2 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleChatSend() } }}
              placeholder="اسأل عن الأنماط..."
              className={`h-9 text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-400' : ''}`}
              disabled={chatLoading}
            />
            <Button onClick={handleChatSend} disabled={!chatInput.trim() || chatLoading} size="sm" className={`bg-gradient-to-l ${themeButtonGradients[colorTheme]} text-white h-9 w-9 p-0`}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ===== Floating Chatbot Button (shown when chat is closed) ===== */}
      {!showChat && (
        <button
          onClick={() => setShowChat(true)}
          className={`fixed bottom-6 left-6 z-[140] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 bg-gradient-to-l ${themeButtonGradients[colorTheme]} text-white no-print`}
          title="المساعد الذكي"
        >
          <Bot className="w-7 h-7" />
        </button>
      )}

      {/* ===== Achievements Modal ===== */}
      {showAchievements && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4" onClick={() => setShowAchievements(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className={`relative w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl custom-scroll ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className={`sticky top-0 bg-gradient-to-l ${themeGradients[colorTheme]} text-white p-4 flex items-center justify-between rounded-t-2xl z-10`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">الإنجازات</h3>
                  <p className="text-xs text-white/70">{totalPoints} نقطة • {unlockedAchievements.length}/{achievements.length} إنجاز</p>
                </div>
              </div>
              <button onClick={() => setShowAchievements(false)} className="text-white/70 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Progress */}
            <div className="px-4 pt-4">
              <Progress value={(unlockedAchievements.length / achievements.length) * 100} className="h-2.5" />
              <p className={`text-xs mt-1.5 text-center ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>إكمال {Math.round((unlockedAchievements.length / achievements.length) * 100)}%</p>
            </div>
            {/* Achievement list */}
            <div className="p-4 space-y-2">
              {achievements.map(ach => {
                const unlocked = unlockedAchievements.includes(ach.id)
                return (
                  <div key={ach.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${unlocked
                    ? `${darkMode ? 'bg-gray-700/50 border-purple-500/50' : 'bg-purple-50 border-purple-200'}`
                    : `${darkMode ? 'bg-gray-700/20 border-gray-700' : 'bg-gray-50 border-gray-200'} opacity-60`
                  }`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${unlocked
                      ? 'bg-gradient-to-br from-yellow-400 to-orange-500'
                      : darkMode ? 'bg-gray-700' : 'bg-gray-200'
                    }`}>
                      {unlocked ? ach.icon : <Lock className="w-4 h-4 text-gray-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold ${unlocked ? (darkMode ? 'text-white' : 'text-gray-900') : darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{ach.title}</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{ach.description}</p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Star className={`w-3.5 h-3.5 ${unlocked ? 'text-yellow-400' : 'text-gray-300'}`} />
                      <span className={`text-xs font-bold ${unlocked ? 'text-yellow-500' : darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{ach.points}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== Tour Overlay ===== */}
      {tourActive && currentTourStep && (
        <>
          <div className="fixed inset-0 z-[200] transition-all duration-300" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={skipTour} />
          {spotlightRect && (
            <div
              className="fixed z-[201] rounded-xl border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] transition-all duration-500 ease-out pointer-events-none"
              style={{ top: spotlightRect.top, left: spotlightRect.left, width: spotlightRect.width, height: spotlightRect.height }}
            />
          )}
          <div
            className="fixed z-[202] w-[300px] sm:w-[340px] transition-all duration-500 ease-out"
            style={{ top: tooltipPos.top, left: tooltipPos.left, transform: 'translateX(-50%)' }}
          >
            <div className={`rounded-2xl shadow-2xl overflow-hidden ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}>
              <div className={`bg-gradient-to-l ${themeGradients[colorTheme]} text-white px-4 py-3 flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white">{currentTourStep.icon}</div>
                  <div>
                    <p className="font-bold text-sm leading-tight">{currentTourStep.title}</p>
                    <p className="text-[10px] text-white/70">الخطوة {tourStep + 1} من {tourSteps.length}</p>
                  </div>
                </div>
                <button onClick={skipTour} className="text-white/70 hover:text-white transition-colors"><X className="w-4 h-4" /></button>
              </div>
              <div className="px-4 py-3">
                <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{currentTourStep.description}</p>
                <div className="flex items-center justify-center gap-1.5 mt-3 mb-2">
                  {tourSteps.map((_, index) => (
                    <div key={index} className={`rounded-full transition-all duration-300 ${index === tourStep ? `w-5 h-1.5 ${themeColors[colorTheme].bg}` : index < tourStep ? `w-1.5 h-1.5 ${themeColors[colorTheme].bg} opacity-50` : `w-1.5 h-1.5 ${darkMode ? 'bg-gray-600' : 'bg-gray-300'}`}`} />
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <Button variant="ghost" size="sm" onClick={skipTour} className={`text-xs ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>تخطي</Button>
                  <div className="flex items-center gap-2">
                    {tourStep > 0 && (<Button variant="outline" size="sm" onClick={prevTourStep} className="gap-1 text-xs h-8 px-3"><ChevronRight className="w-3 h-3" />السابق</Button>)}
                    <Button size="sm" onClick={nextTourStep} className={`gap-1 text-xs h-8 px-4 bg-gradient-to-l ${themeButtonGradients[colorTheme]} hover:opacity-90 text-white`}>
                      {tourStep < tourSteps.length - 1 ? (<><span>التالي</span><ChevronLeft className="w-3 h-3" /></>) : (<><Check className="w-3 h-3" /><span>انتهى</span></>)}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
