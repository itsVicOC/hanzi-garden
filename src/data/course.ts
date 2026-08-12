export interface CharacterItem {
  id: string
  glyph: string
  word: string
  example: string
  speechText: string
  visualCue: string
}

export interface WeekPlan {
  id: number
  title: string
  subtitle: string
  characters: CharacterItem[]
  signs: string[]
  sticker: string
  scene: string
  lessons: LessonPlan[]
}

export interface LessonPlan {
  id: string
  day: number
  characterId: string
}

type CharacterSeed = [glyph: string, word: string, example: string, visualCue: string]

const seeds: CharacterSeed[][] = [
  [['我', '我们', '我会自己收玩具。', 'person-standing'], ['你', '你好', '你好，我们一起玩。', 'hand'], ['他', '他们', '他正在认真看书。', 'user-round'], ['人', '家人', '公园里有很多人。', 'users'], ['家', '回家', '我们一起回家。', 'house']],
  [['爸', '爸爸', '爸爸陪我搭积木。', 'briefcase'], ['妈', '妈妈', '妈妈和我读绘本。', 'heart'], ['爷', '爷爷', '爷爷带我去散步。', 'glasses'], ['奶', '奶奶', '奶奶笑得很开心。', 'smile'], ['友', '朋友', '我和朋友一起玩。', 'handshake']],
  [['门', '开门', '轻轻地把门打开。', 'door-open'], ['口', '门口', '小鞋子放在门口。', 'circle'], ['里', '里面', '积木在盒子里面。', 'package-open'], ['外', '外面', '外面有一棵大树。', 'trees'], ['上', '上面', '小书在桌子上面。', 'arrow-up']],
  [['下', '下面', '球滚到了椅子下面。', 'arrow-down'], ['开', '打开', '打开书看一看。', 'book-open'], ['关', '关门', '出门前把灯关好。', 'power'], ['出', '出去', '我们出去晒太阳。', 'log-out'], ['入', '入口', '从入口慢慢走进去。', 'log-in']],
  [['看', '看书', '我喜欢安静地看书。', 'eye'], ['听', '听见', '我听见小鸟在唱歌。', 'ear'], ['说', '说话', '我会轻轻地说话。', 'message-circle'], ['吃', '吃饭', '洗手以后再吃饭。', 'utensils'], ['喝', '喝水', '运动以后要喝水。', 'cup-soda']],
  [['玩', '玩耍', '大家一起开心地玩。', 'puzzle'], ['坐', '坐下', '坐下时小脚放稳。', 'armchair'], ['跑', '跑步', '在安全的地方跑步。', 'person-standing'], ['来', '过来', '请到我这里来。', 'arrow-left'], ['去', '出去', '我们去公园看花。', 'arrow-right']],
  [['手', '小手', '小手洗得真干净。', 'hand'], ['眼', '眼睛', '眼睛可以看见颜色。', 'eye'], ['耳', '耳朵', '耳朵可以听见声音。', 'ear'], ['头', '抬头', '抬头看看蓝蓝的天。', 'circle-user'], ['笑', '微笑', '见到朋友笑一笑。', 'smile']],
  [['哭', '哭泣', '难过时可以告诉大人。', 'frown'], ['大', '大树', '这棵树又高又大。', 'maximize'], ['小', '小花', '草地上开着小花。', 'minimize'], ['多', '很多', '篮子里有很多苹果。', 'plus'], ['少', '很少', '盘子里的饼干变少了。', 'minus']],
  [['日', '日光', '太阳带来明亮的日光。', 'sun'], ['月', '月亮', '月亮挂在夜空中。', 'moon'], ['天', '天空', '今天的天空很蓝。', 'cloud-sun'], ['山', '小山', '远处有一座小山。', 'mountain'], ['水', '河水', '清清的河水向前流。', 'waves']],
  [['火', '火苗', '看到火要告诉大人。', 'flame'], ['木', '木头', '小桌子是木头做的。', 'trees'], ['花', '花朵', '花园里的花开了。', 'flower'], ['草', '小草', '雨后小草更绿了。', 'sprout'], ['雨', '下雨', '下雨天要带雨伞。', 'cloud-rain']],
  [['风', '大风', '风吹动了小风车。', 'wind'], ['云', '白云', '白云在天空慢慢走。', 'cloud'], ['车', '汽车', '坐车要系好安全带。', 'bus'], ['路', '马路', '过马路要看红绿灯。', 'route'], ['书', '图书', '看完图书放回原处。', 'book-open']],
  [['园', '花园', '花园里有花和小树。', 'trees'], ['店', '商店', '商店里有很多物品。', 'store'], ['红', '红色', '红灯亮了要停下。', 'circle-stop'], ['绿', '绿色', '绿灯亮了再通行。', 'circle-play'], ['灯', '路灯', '天黑以后路灯亮了。', 'lamp']],
]

const weekMeta = [
  ['认识自己', '从“我”出发，认识身边的人', '姓名贴', 'scene-family'],
  ['我的家人', '和熟悉的人打个招呼', '家庭相框', 'scene-family'],
  ['家里找一找', '在房间里发现方位', '小房子', 'scene-home'],
  ['进进出出', '在生活里理解动作', '彩色钥匙', 'scene-home'],
  ['听说看吃喝', '用五官体验每一天', '小话筒', 'scene-actions'],
  ['一起动起来', '在游戏里认识动作', '彩色皮球', 'scene-actions'],
  ['身体好朋友', '认识身体和微笑', '小手印', 'scene-body'],
  ['大小与心情', '发现变化，表达感受', '笑脸花', 'scene-body'],
  ['日月山水', '抬头看看大自然', '小太阳', 'scene-nature'],
  ['花草风雨', '在四季里找汉字', '纸风车', 'scene-nature'],
  ['出门看一看', '在路上认识生活汉字', '小巴士', 'scene-town'],
  ['安全小达人', '看懂常见颜色和标识', '红绿灯', 'scene-town'],
] as const

const signsByWeek: string[][] = [[], [], ['入口'], ['出口', '入口'], [], [], [], [], [], [], ['医院', '男', '女'], ['停', '药品', '危险', '禁止']]

export const weeks: WeekPlan[] = seeds.map((weekSeeds, index) => ({
  id: index + 1,
  title: weekMeta[index][0],
  subtitle: weekMeta[index][1],
  characters: weekSeeds.map(([glyph, word, example, visualCue]) => ({
    id: `w${index + 1}-${glyph}`,
    glyph,
    word,
    example,
    speechText: `${glyph}，${word}。${example}`,
    visualCue,
  })),
  signs: signsByWeek[index],
  sticker: weekMeta[index][2],
  scene: `./assets/generated/${weekMeta[index][3]}.webp`,
  lessons: weekSeeds.map(([glyph], day) => ({ id: lessonId(index + 1, day + 1), day: day + 1, characterId: `w${index + 1}-${glyph}` })),
}))

export const safetySigns = ['出口', '入口', '男', '女', '医院', '药品', '停', '危险', '禁止']

export function createCustomCharacter(glyph: string, weekId: number): CharacterItem {
  const known = weeks.flatMap((week) => week.characters).find((item) => item.glyph === glyph)
  return known ?? {
    id: `w${weekId}-custom-${glyph}`,
    glyph,
    word: glyph,
    example: `我在生活里找到了“${glyph}”。`,
    speechText: `${glyph}。我在生活里找到了${glyph}。`,
    visualCue: 'sparkles',
  }
}

export function lessonId(weekId: number, day: number) {
  return `w${weekId}-d${day}`
}
