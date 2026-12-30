export type PaletteRole = 'primary' | 'secondary' | 'accent' | 'surface';

export interface ActivePalette {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
}

export interface Pigment {
  id: string;
  name: string;
  pinyin: string;
  english: string;
  hex: string;
  collectionId: string;
  roleHint: PaletteRole;
  note: string;
  tags: string[];
}

export interface MoodCollection {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  palette: ActivePalette;
}

export const MOOD_COLLECTIONS: MoodCollection[] = [
  {
    id: 'celadon',
    title: '青瓷烟雨',
    subtitle: 'Celadon Mist',
    description: '宋瓷窑变与江南雨雾的清透层次，适合阅读器、文化机构与品牌官网。',
    palette: {
      name: '青瓷烟雨',
      primary: '#2E5E63',
      secondary: '#6B8E88',
      accent: '#C98A2C',
      surface: '#F4F3EE',
    },
  },
  {
    id: 'cinnabar',
    title: '朱砂绛阙',
    subtitle: 'Cinnabar Court',
    description: '故宫墙朱与金箔赭石的庄重对撞，适用于艺术展览、出版物与视觉专题。',
    palette: {
      name: '朱砂绛阙',
      primary: '#A8322D',
      secondary: '#4B3632',
      accent: '#D49A3A',
      surface: '#F8F4EE',
    },
  },
  {
    id: 'ink',
    title: '松烟水墨',
    subtitle: 'Pine Soot Ink',
    description: '宣纸留白与松烟焦墨的克制张力，突出排版呼吸感与极简现代气质。',
    palette: {
      name: '松烟水墨',
      primary: '#2B3033',
      secondary: '#667074',
      accent: '#B55D4C',
      surface: '#F6F5F1',
    },
  },
  {
    id: 'amber',
    title: '秋实琥珀',
    subtitle: 'Autumn Amber',
    description: '银杏、琥珀与陶土构筑的温厚暖调，适合生活方式、餐饮与手作设计系统。',
    palette: {
      name: '秋实琥珀',
      primary: '#9A5B25',
      secondary: '#5D6B53',
      accent: '#C99B3B',
      surface: '#FBF7F0',
    },
  },
  {
    id: 'moonwhite',
    title: '月白霜华',
    subtitle: 'Moonlight Frost',
    description: '靛青与月白交织的静谧冷调，兼顾高清晰度与科技产品的理性美学。',
    palette: {
      name: '月白霜华',
      primary: '#2C496E',
      secondary: '#6E8299',
      accent: '#C2745E',
      surface: '#F3F5F8',
    },
  },
  {
    id: 'twilight',
    title: '紫宸暮云',
    subtitle: 'Twilight Plum',
    description: '暮山紫与藕荷灰的含蓄层次，适用于创意工作室、播客与数字杂志。',
    palette: {
      name: '紫宸暮云',
      primary: '#563D5E',
      secondary: '#7B6D7E',
      accent: '#C78A5B',
      surface: '#F7F4F6',
    },
  },
];

export const PIGMENTS: Pigment[] = [
  { id: 'tianqing', name: '天青', pinyin: 'Tiān Qīng', english: 'Ru Celadon Blue', hex: '#2E5E63', collectionId: 'celadon', roleHint: 'primary', note: '雨过天青云破处，冷而不寒，沉稳耐看。', tags: ['青绿', '主色', '宋瓷'] },
  { id: 'meiziqing', name: '梅子青', pinyin: 'Méi Zi Qīng', english: 'Plum Celadon', hex: '#6B8E88', collectionId: 'celadon', roleHint: 'secondary', note: '龙泉青瓷釉色，柔和中性，适合次级容器与图标。', tags: ['青绿', '柔和', '辅色'] },
  { id: 'qinglan', name: '秘色青', pinyin: 'Mì Sè Qīng', english: 'Secret Kiln Jade', hex: '#4F7772', collectionId: 'celadon', roleHint: 'secondary', note: '如冰似玉的灰调青色，兼顾品牌识别与可读性。', tags: ['青绿', '雅致'] },
  { id: 'yanzhu', name: '鹅梨帐中', pinyin: 'É Lí', english: 'Gilded Pear', hex: '#C98A2C', collectionId: 'celadon', roleHint: 'accent', note: '微暖琥珀金，与冷调青瓷形成清朗的视觉焦点。', tags: ['金色', '点缀', '暖色'] },
  { id: 'yushui', name: '雨白', pinyin: 'Yǔ Bái', english: 'Rain Paper', hex: '#F4F3EE', collectionId: 'celadon', roleHint: 'surface', note: '略带青灰暖意的宣纸底色，长时间阅读不易疲劳。', tags: ['底色', '留白'] },
  { id: 'zhulv', name: '竹青', pinyin: 'Zhú Qīng', english: 'Bamboo Glaze', hex: '#3F6E5D', collectionId: 'celadon', roleHint: 'primary', note: '湿润竹叶的翠沉质感，适合成功态与生态主题。', tags: ['绿色', '自然'] },
  { id: 'zhusha', name: '朱砂', pinyin: 'Zhū Shā', english: 'Cinnabar Red', hex: '#A8322D', collectionId: 'cinnabar', roleHint: 'primary', note: '沉着不浮的矿物红，比正红更富书卷与印泥气息。', tags: ['红色', '印泥', '主色'] },
  { id: 'jiangzi', name: '绛紫', pinyin: 'Jiàng Zǐ', english: 'Imperial Wine', hex: '#6E2B31', collectionId: 'cinnabar', roleHint: 'primary', note: '暗调绛红，适合标题强调与高端版面框架。', tags: ['红色', '深色'] },
  { id: 'tanmu', name: '檀木褐', pinyin: 'Tán Mù Hè', english: 'Sandalwood Umber', hex: '#4B3632', collectionId: 'cinnabar', roleHint: 'secondary', note: '陈年红木般的温润深褐，常作正文字色或暗色边框。', tags: ['褐色', '辅色'] },
  { id: 'chijin', name: '赤金', pinyin: 'Chì Jīn', english: 'Burnished Gold', hex: '#D49A3A', collectionId: 'cinnabar', roleHint: 'accent', note: '温厚鎏金，用于徽标、分割细线与数据高亮。', tags: ['金色', '点缀'] },
  { id: 'oufen', name: '宫粉', pinyin: 'Gōng Fěn', english: 'Palace Blush', hex: '#D9A79F', collectionId: 'cinnabar', roleHint: 'accent', note: '柔和浅绛粉，缓和朱砂的强烈张力。', tags: ['粉色', '柔和'] },
  { id: 'xuanzhi', name: '古宣', pinyin: 'Gǔ Xuān', english: 'Aged Xuan Paper', hex: '#F8F4EE', collectionId: 'cinnabar', roleHint: 'surface', note: '微黄旧纸色调，自带画册与出版物温感。', tags: ['底色', '暖白'] },
  { id: 'jiaomo', name: '焦墨', pinyin: 'Jiāo Mò', english: 'Scorched Ink', hex: '#1E2123', collectionId: 'ink', roleHint: 'primary', note: '浓而不死的墨色，用于高对比标题与核心按钮。', tags: ['墨色', '中性', '主色'] },
  { id: 'songyan', name: '松烟', pinyin: 'Sōng Yān', english: 'Pine Soot', hex: '#2B3033', collectionId: 'ink', roleHint: 'primary', note: '微带青冷调的松烟墨，适合现代极简 UI 主色。', tags: ['墨色', '极简'] },
  { id: 'chunchen', name: '烟灰', pinyin: 'Yān Huī', english: 'Inkstone Slate', hex: '#667074', collectionId: 'ink', roleHint: 'secondary', note: '砚池余墨的中间灰，适用于辅助文字与图标。', tags: ['灰色', '辅色'] },
  { id: 'yinshen', name: '银鼠', pinyin: 'Yín Shǔ', english: 'Silver Mist', hex: '#A7AEAE', collectionId: 'ink', roleHint: 'secondary', note: '轻盈细线灰，用于卡片描边与表格分割。', tags: ['灰色', '边框'] },
  { id: 'yinzhu', name: '印泥', pinyin: 'Yìn Ní', english: 'Seal Vermilion', hex: '#B55D4C', collectionId: 'ink', roleHint: 'accent', note: '水墨画一角的小小朱印，克制而画龙点睛。', tags: ['红色', '点缀'] },
  { id: 'sujuan', name: '素绢', pinyin: 'Sù Juàn', english: 'Raw Silk', hex: '#F6F5F1', collectionId: 'ink', roleHint: 'surface', note: '纯净中带丝微暖意，为排版提供优雅留白。', tags: ['底色', '留白'] },
  { id: 'zheshi', name: '赭石', pinyin: 'Zhě Shí', english: 'Ochre Clay', hex: '#9A5B25', collectionId: 'amber', roleHint: 'primary', note: '国画山水常用暖赭，扎实温润，富有土地气息。', tags: ['棕色', '暖色', '主色'] },
  { id: 'hupo', name: '琥珀', pinyin: 'Hǔ Pò', english: 'Warm Amber', hex: '#C99B3B', collectionId: 'amber', roleHint: 'accent', note: '通透的松脂黄，适合提示、徽章与重点数据。', tags: ['黄色', '点缀'] },
  { id: 'taotu', name: '陶土', pinyin: 'Táo Tǔ', english: 'Terracotta', hex: '#B26748', collectionId: 'amber', roleHint: 'accent', note: '烧制粗陶的温厚橙棕，亲和力极强。', tags: ['橙色', '手作'] },
  { id: 'cangtai', name: '苍苔', pinyin: 'Cāng Tái', english: 'Moss Olive', hex: '#5D6B53', collectionId: 'amber', roleHint: 'secondary', note: '低饱和橄榄绿，与赭石琥珀形成自然平衡。', tags: ['绿色', '辅色'] },
  { id: 'yinxing', name: '银杏', pinyin: 'Yín Xìng', english: 'Ginkgo Leaf', hex: '#D8B24C', collectionId: 'amber', roleHint: 'accent', note: '明快却不刺眼的秋叶黄，适合暗底高亮文字。', tags: ['黄色', '暖色'] },
  { id: 'mima', name: '米麻', pinyin: 'Mǐ Má', english: 'Linen Cream', hex: '#FBF7F0', collectionId: 'amber', roleHint: 'surface', note: '亚麻织物般的柔和奶白，适合生活美学页面。', tags: ['底色', '暖白'] },
  { id: 'huaqing', name: '花青', pinyin: 'Huā Qīng', english: 'Botanical Indigo', hex: '#2C496E', collectionId: 'moonwhite', roleHint: 'primary', note: '沉静典雅的蓝青色调，兼顾专业感与东方意蕴。', tags: ['蓝色', '主色', '科技'] },
  { id: 'qunqing', name: '群青', pinyin: 'Qún Qīng', english: 'Mineral Ultramarine', hex: '#36568A', collectionId: 'moonwhite', roleHint: 'primary', note: '青金石研制的浓郁蓝色，视觉辨识度高。', tags: ['蓝色', '矿物'] },
  { id: 'piaobai', name: '缥碧', pinyin: 'Piāo Bì', english: 'Slate Breeze', hex: '#6E8299', collectionId: 'moonwhite', roleHint: 'secondary', note: '克制的灰蓝色，用于次级按钮、标签与图标。', tags: ['蓝色', '辅色'] },
  { id: 'shanhu', name: '珊瑚', pinyin: 'Shān Hú', english: 'Coral Terracotta', hex: '#C2745E', collectionId: 'moonwhite', roleHint: 'accent', note: '温和暖珊瑚，为冷蓝界面注入一丝人文温度。', tags: ['暖色', '点缀'] },
  { id: 'yuebai', name: '月白', pinyin: 'Yuè Bái', english: 'Moonlight White', hex: '#E6ECF2', collectionId: 'moonwhite', roleHint: 'surface', note: '微泛淡蓝的月光色调，适合卡片浅底与悬浮态。', tags: ['底色', '冷白'] },
  { id: 'shuanghua', name: '霜华', pinyin: 'Shuāng Huá', english: 'Frost Canvas', hex: '#F3F5F8', collectionId: 'moonwhite', roleHint: 'surface', note: '清爽干净的冷调白纸色，适合数据与工具面板。', tags: ['底色', '简洁'] },
  { id: 'mushanzi', name: '暮山紫', pinyin: 'Mù Shān Zǐ', english: 'Dusk Mountain Violet', hex: '#563D5E', collectionId: 'twilight', roleHint: 'primary', note: '凝烟暮色中的沉紫，内敛而富有戏剧层次。', tags: ['紫色', '主色'] },
  { id: 'ouhe', name: '藕荷', pinyin: 'Ǒu Hé', english: 'Lotus Mist', hex: '#7B6D7E', collectionId: 'twilight', roleHint: 'secondary', note: '烟灰紫调，优雅温和，适合副标题与装饰块。', tags: ['紫色', '辅色'] },
  { id: 'zitan', name: '紫檀', pinyin: 'Zǐ Tán', english: 'Rosewood', hex: '#432C36', collectionId: 'twilight', roleHint: 'secondary', note: '深沉紫褐，可用于暗色模式卡片底与文字。', tags: ['深色', '褐色'] },
  { id: 'chenxi', name: '晨曦', pinyin: 'Chén Xī', english: 'Dawn Apricot', hex: '#C78A5B', collectionId: 'twilight', roleHint: 'accent', note: '微光暖杏色，提亮暮紫的静谧基调。', tags: ['暖色', '点缀'] },
  { id: 'dingxiang', name: '丁香', pinyin: 'Dīng Xiāng', english: 'Lilac Ash', hex: '#B4A1BA', collectionId: 'twilight', roleHint: 'accent', note: '浅灰丁香色，适合状态标签与浅色边框。', tags: ['紫色', '柔和'] },
  { id: 'xiaobai', name: '藕白', pinyin: 'Ǒu Bái', english: 'Muted Orchid White', hex: '#F7F4F6', collectionId: 'twilight', roleHint: 'surface', note: '带微弱紫粉余韵的纸白底色，气质柔和。', tags: ['底色', '留白'] },
];
