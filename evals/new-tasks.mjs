// Walls and frames written after the prompt was changed for them, and before
// it was tried on any: what the change is judged by.
const T = (id, kind, lang, size, ask, key) => ({ id, kind, lang, size, ask, ...key });
export const later = [
  T("newwall1", "wall", "en", "S", `A kanban wall with two columns. "Packed" has the cards "Tent" and "Stove". "Missing" has "Torch" and "Matches".`,
    { n: { a: "Tent", b: "Stove", c: "Torch", d: "Matches" }, in: { Packed: "a b", Missing: "c d" } }),
  T("newwall2", "wall", "zh", "S", "画一块读书看板，三列。“想读”有卡片“活着”、“三体”；“在读”有“围城”；“读完”有“边城”、“呐喊”。",
    { n: { a: "活着", b: "三体", c: "围城", d: "边城", e: "呐喊" }, in: { 想读: "a b", 在读: "c", 读完: "d e" } }),
  T("newwall3", "wall", "en", "M", `A kanban wall for a garden. Column "Later": "Build a pond", "Move the roses". Column "This month": "Sow beans", "Prune apple tree", "Fix the fence". Column "Today": "Water seedlings". Column "Finished": "Order compost", "Sharpen tools", "Clean greenhouse".`,
    { n: { a: "Build a pond", b: "Move the roses", c: "Sow beans", d: "Prune apple tree", e: "Fix the fence", f: "Water seedlings", g: "Order compost", h: "Sharpen tools", i: "Clean greenhouse" }, in: { Later: "a b", "This month": "c d e", Today: "f", Finished: "g h i" } }),
  T("newwall4", "wall", "zh", "M", "画招聘进度看板，四列。“新简历”：“小林”、“阿哲”、“佳宁”。“电话沟通”：“大伟”、“思思”。“面试”：“老周”。“已录用”：“小满”、“若曦”、“志远”。",
    { n: { a: "小林", b: "阿哲", c: "佳宁", d: "大伟", e: "思思", f: "老周", g: "小满", h: "若曦", i: "志远" }, in: { 新简历: "a b c", 电话沟通: "d e", 面试: "f", 已录用: "g h i" } }),
  T("newwall5", "wall", "en", "L", `A kanban wall for a film shoot, with five columns. "Script": "Scene 12 rewrite", "New ending", "Shorter opening". "Casting": "Lead actor", "Taxi driver", "Twins (age 8)". "Locations": "Harbour", "Old cinema", "Night market", "Rooftop". "Shooting": "Scene 3", "Scene 7". "Wrapped": "Scene 1", "Scene 2", "Train station", "Car chase".`,
    { n: { a: "Scene 12 rewrite", b: "New ending", c: "Shorter opening", d: "Lead actor", e: "Taxi driver", f: "Twins (age 8)", g: "Harbour", h: "Old cinema", i: "Night market", j: "Rooftop", k: "Scene 3", l: "Scene 7", m: "Scene 1", o: "Scene 2", p: "Train station", q: "Car chase" }, in: { Script: "a b c", Casting: "d e f", Locations: "g h i j", Shooting: "k l", Wrapped: "m o p q" } }),
  T("newwall6", "wall", "zh", "L", "画婚礼筹备看板，五列。“待定”：“蜜月地点”、“伴手礼”、“乐队”。“询价”：“花艺”、“摄影师”、“婚车”、“甜品台”。“已预订”：“酒店”、“司仪”。“进行中”：“写请柬”、“试妆”、“排座位”。“完成”：“定日子”、“买戒指”、“拍婚纱照”、“选礼服”。",
    { n: { a: "蜜月地点", b: "伴手礼", c: "乐队", d: "花艺", e: "摄影师", f: "婚车", g: "甜品台", h: "酒店", i: "司仪", j: "写请柬", k: "试妆", l: "排座位", m: "定日子", o: "买戒指", p: "拍婚纱照", q: "选礼服" }, in: { 待定: "a b c", 询价: "d e f g", 已预订: "h i", 进行中: "j k l", 完成: "m o p q" } }),
  T("newframe1", "arch", "en", "S", `Draw a "Laptop" with an arrow to a "Router", and an arrow from the router to a "Printer". Put the router and the printer in a frame titled "Home". The laptop is outside the frame.`,
    { n: { a: "Laptop", b: "Router", c: "Printer" }, e: "a>b b>c", in: { Home: "b c" }, outside: "a" }),
  T("newframe2", "arch", "zh", "S", "画一张图：“顾客”有一个箭头指向“前台”，前台有一个箭头指向“厨房”，厨房有一个箭头指向“仓库”。把“前台”、“厨房”、“仓库”放在标题为“餐厅”的框里，顾客在框外。",
    { n: { a: "顾客", b: "前台", c: "厨房", d: "仓库" }, e: "a>b b>c c>d", in: { 餐厅: "b c d" }, outside: "a" }),
  T("newframe3", "arch", "en", "M", `Draw two frames. The frame "Browser" holds "Page" and "Service worker". The frame "Backend" holds "Gateway", "Accounts" and "Billing". Outside both frames is "Bank". Arrows: page to service worker, service worker to gateway labelled "fetch", gateway to accounts, gateway to billing, billing to bank labelled "charge".`,
    { n: { a: "Page", b: "Service worker", c: "Gateway", d: "Accounts", e: "Billing", f: "Bank" }, e: "a>b b>c:fetch c>d c>e e>f:charge", in: { Browser: "a b", Backend: "c d e" }, outside: "f" }),
  T("newframe4", "arch", "zh", "M", "画两个框。标题为“门店”的框里有“收银机”和“扫码枪”；标题为“总部”的框里有“库存系统”、“财务系统”、“报表”。框外有“供应商”。箭头：扫码枪指向收银机；收银机指向库存系统，写“销量”；收银机指向财务系统，写“流水”；库存系统指向供应商，写“补货”；库存系统指向报表；财务系统指向报表。",
    { n: { a: "收银机", b: "扫码枪", c: "库存系统", d: "财务系统", e: "报表", f: "供应商" }, e: "b>a a>c:销量 a>d:流水 c>f:补货 c>e d>e", in: { 门店: "a b", 总部: "c d e" }, outside: "f" }),
  T("newframe5", "arch", "en", "L", `Draw three frames. "Factory" holds "Sensors", "Controller" and "Local buffer". "Cloud" holds "Ingest", "Time series DB", "Alert rules" and "Model". "Office" holds "Dashboard" and "Planner". Outside the frames are "Technician" and "Supplier". Arrows: sensors to controller; controller to local buffer; local buffer to ingest, labelled "hourly"; ingest to time series DB; time series DB to alert rules; time series DB to model; model to planner, labelled "forecast"; time series DB to dashboard; alert rules to technician, labelled "page"; planner to supplier, labelled "order".`,
    { n: { a: "Sensors", b: "Controller", c: "Local buffer", d: "Ingest", e: "Time series DB", f: "Alert rules", g: "Model", h: "Dashboard", i: "Planner", j: "Technician", k: "Supplier" }, e: "a>b b>c c>d:hourly d>e e>f e>g g>i:forecast e>h f>j:page i>k:order", in: { Factory: "a b c", Cloud: "d e f g", Office: "h i" }, outside: "j k" }),
  T("newframe6", "arch", "zh", "L", "画三个框。“前端”框里有“网页”、“小程序”；“服务”框里有“网关”、“登录”、“订单”、“库存”；“数据”框里有“主库”、“缓存”、“日志”。框外有“用户”和“短信平台”。箭头：用户指向网页；用户指向小程序；网页指向网关；小程序指向网关；网关指向登录；网关指向订单；订单指向库存；登录指向短信平台，写“验证码”；登录指向缓存；订单指向主库；库存指向主库；网关指向日志。",
    { n: { a: "网页", b: "小程序", c: "网关", d: "登录", e: "订单", f: "库存", g: "主库", h: "缓存", i: "日志", j: "用户", k: "短信平台" }, e: "j>a j>b a>c b>c c>d c>e e>f d>k:验证码 d>h e>g f>g c>i", in: { 前端: "a b", 服务: "c d e f", 数据: "g h i" }, outside: "j k" }),
];

// Class diagrams written before the prompt was changed for inheritance.
export const classes = [
  T("newclass1", "class", "en", "S", `A class diagram. "Shape" has the attribute "color". "Circle" has "radius" and "Square" has "side". Circle and Square inherit from Shape.`,
    { n: { a: "Shape", b: "Circle", c: "Square" }, f: { a: "color", b: "radius", c: "side" }, e: "b>a c>a" }),
  T("newclass2", "class", "zh", "S", "画类图：“乐器”有属性“音域”，“钢琴”有“键数”，“小提琴”有“弦数”。钢琴和小提琴都继承自乐器。",
    { n: { a: "乐器", b: "钢琴", c: "小提琴" }, f: { a: "音域", b: "键数", c: "弦数" }, e: "b>a c>a" }),
  T("newclass3", "class", "en", "M", `A class diagram for a bank. "Account" has "number" and "balance". "Savings" is a subclass of Account and has "rate". "Checking" is a subclass of Account and has "limit". "Customer" has "name" and "email", and is joined to Account by a plain line labelled "owns". "Branch" has "city", and is joined to Account by a plain line labelled "keeps".`,
    { n: { a: "Account", b: "Savings", c: "Checking", d: "Customer", e: "Branch" }, f: { a: "number balance", b: "rate", c: "limit", d: "name email", e: "city" }, e: "b>a c>a d-a:owns e-a:keeps" }),
  T("newclass4", "class", "zh", "M", "画一张动物园的类图。“动物”有属性“名字”和“年龄”。“鸟”和“鱼”是动物的子类，鸟有“翼展”，鱼有“水温”。“企鹅”是鸟的子类，有“潜水深度”。“饲养员”有“工号”，和动物之间用一条普通连线，写“照顾”。",
    { n: { a: "动物", b: "鸟", c: "鱼", d: "企鹅", e: "饲养员" }, f: { a: "名字 年龄", b: "翼展", c: "水温", d: "潜水深度", e: "工号" }, e: "b>a c>a d>b e-a:照顾" }),
  T("newclass5", "class", "en", "L", `A class diagram of a media library. "Item" has "title" and "added". "Audio", "Video" and "Photo" extend Item: Audio has "bitrate", Video has "duration" and Photo has "camera". "Song" and "Podcast" extend Audio: Song has "album" and Podcast has "episode". "Film" extends Video and has "director". "Playlist" has "label" and is joined to Item by a plain line labelled "lists". "User" has "nickname" and is joined to Playlist by a plain line labelled "makes".`,
    { n: { a: "Item", b: "Audio", c: "Video", d: "Photo", e: "Song", f: "Podcast", g: "Film", h: "Playlist", i: "User" }, f: { a: "title added", b: "bitrate", c: "duration", d: "camera", e: "album", f: "episode", g: "director", h: "label", i: "nickname" }, e: "b>a c>a d>a e>b f>b g>c h-a:lists i-h:makes" }),
  T("newclass6", "class", "zh", "L", "画支付系统的类图。“支付方式”有属性“名称”、“限额”。“银行卡”、“电子钱包”、“礼品卡”继承支付方式：银行卡有“卡号”，电子钱包有“账号”，礼品卡有“面值”。“信用卡”和“借记卡”继承银行卡：信用卡有“账单日”，借记卡有“开户行”。“订单”有“单号”，和支付方式之间用一条普通连线，写“使用”。“退款”有“原因”，和订单之间用一条普通连线，写“对应”。“买家”有“昵称”，和订单之间用一条普通连线，写“提交”。",
    { n: { a: "支付方式", b: "银行卡", c: "电子钱包", d: "礼品卡", e: "信用卡", f: "借记卡", g: "订单", h: "退款", i: "买家" }, f: { a: "名称 限额", b: "卡号", c: "账号", d: "面值", e: "账单日", f: "开户行", g: "单号", h: "原因", i: "昵称" }, e: "b>a c>a d>a e>b f>b g-a:使用 h-g:对应 i-g:提交" }),
];
