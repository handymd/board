// The diagrams that are asked for, each with the answer a program checks
// against. `n` names the texts, `e` says what joins what: a>b is an arrow,
// a-b a line whose direction does not matter, and what follows : is its label.
// `f` are the fields of a table, `in` what stands in which frame or column,
// `either` are arrows the request leaves open to point either way, and
// `says` words that must be somewhere in the diagram.
import { later, classes } from "./new-tasks.mjs";
const T = (id, kind, lang, size, ask, key) => ({ id, kind, lang, size, ask, ...key });

export const drawings = [
  // Flows
  T("flow1", "flow", "zh", "S", "画一张请假流程图：从“提交申请”开始，到“主管审批”。如果“同意”，就到“登记假期”；如果“不同意”，就到“通知员工”。",
    { n: { a: "提交申请", b: "主管审批", c: "登记假期", d: "通知员工" }, e: "a>b b>c:同意 b>d:不同意" }),
  T("flow2", "flow", "en", "S", `A flow chart of making tea. "Boil water", then "Warm the pot", then "Add leaves", then "Steep". After that ask "Strong enough?": on "yes" go to "Pour", on "no" go back to "Steep".`,
    { n: { a: "Boil water", b: "Warm the pot", c: "Add leaves", d: "Steep", e: "Strong enough?", f: "Pour" }, e: "a>b b>c c>d d>e e>f:yes e>d:no" }),
  T("flow3", "flow", "zh", "M", "画退货流程：“收到退货申请”之后判断“是否超过七天”。“是”就“拒绝退货”，“否”就“寄回商品”。寄回后“仓库验货”，再判断“商品完好”：“完好”就“原路退款”，“有损坏”就“联系客服”。客服处理后也到“原路退款”。退款之后和拒绝退货之后，都到“关闭工单”。",
    { n: { a: "收到退货申请", b: "是否超过七天", c: "拒绝退货", d: "寄回商品", e: "仓库验货", f: "商品完好", g: "原路退款", h: "联系客服", i: "关闭工单" }, e: "a>b b>c:是 b>d:否 d>e e>f f>g:完好 f>h:有损坏 h>g g>i c>i" }),
  T("flow4", "flow", "en", "M", `Draw how a bug gets fixed. "Bug reported" leads to "Triage". From triage, "duplicate" leads to "Close as duplicate" and "valid" leads to "Assign owner". The owner's next step is "Write failing test", then "Fix the code", then "Code review". From review, "changes asked" goes back to "Fix the code", and "approved" goes to "Merge". After merging comes "Release", and after the release "Tell the reporter".`,
    { n: { a: "Bug reported", b: "Triage", c: "Close as duplicate", d: "Assign owner", e: "Write failing test", f: "Fix the code", g: "Code review", h: "Merge", i: "Release", j: "Tell the reporter" }, e: "a>b b>c:duplicate b>d:valid d>e e>f f>g g>f:changes_asked g>h:approved h>i i>j" }),
  T("flow5", "flow", "zh", "L", "画一张搬家的流程图。“决定搬家”之后同时做三件事：“找新房”、“整理旧物”、“通知房东”。“找新房”之后“看房”，看房后判断“满意吗”：“不满意”回到“找新房”，“满意”就“签合同”。“整理旧物”之后分成“卖掉”、“捐掉”和“打包”三条路。“通知房东”之后“约定退租日”，然后“退押金”。“签合同”和“打包”都通向“预约搬家公司”，之后“搬运”，再“拆箱”。拆箱后分别去“开通宽带”和“更新地址”，这两步都通向“请朋友吃饭”。",
    { n: { a: "决定搬家", b: "找新房", c: "整理旧物", d: "通知房东", e: "看房", f: "满意吗", g: "签合同", h: "卖掉", i: "捐掉", j: "打包", k: "约定退租日", l: "退押金", m: "预约搬家公司", o: "搬运", p: "拆箱", q: "开通宽带", r: "更新地址", s: "请朋友吃饭" }, e: "a>b a>c a>d b>e e>f f>b:不满意 f>g:满意 c>h c>i c>j d>k k>l g>m j>m m>o o>p p>q p>r q>s r>s" }),
  T("flow6", "flow", "en", "L", `Draw the hiring process. "Open role" leads to "Write job post", then "Collect applications", then "Screen CVs". Screening leads to "Reject" when "no fit" and to "Phone call" when "good fit". The phone call leads to "Reject" when "not a match" and to "Take-home task" when "promising". The task goes to "Review task", which leads to "Reject" when "weak" and to "Team interview" when "strong". The team interview leads to "Discuss", and from there "split opinions" goes to "Second interview", "no" goes to "Reject" and "yes" goes to "Check references". The second interview goes back to "Discuss". References lead to "Make offer". The offer leads to "Sign contract" when "accepted", and to "Collect applications" when "declined". The contract leads to both "Order laptop" and "Create accounts", and both lead to "First day". "Reject" leads to "Send kind email".`,
    { n: { a: "Open role", b: "Write job post", c: "Collect applications", d: "Screen CVs", x: "Reject", f: "Phone call", g: "Take-home task", h: "Review task", i: "Team interview", j: "Discuss", k: "Second interview", l: "Check references", m: "Make offer", o: "Sign contract", p: "Order laptop", q: "Create accounts", r: "First day", s: "Send kind email" }, e: "a>b b>c c>d d>x:no_fit d>f:good_fit f>x:not_a_match f>g:promising g>h h>x:weak h>i:strong i>j j>k:split_opinions j>x:no j>l:yes k>j l>m m>o:accepted m>c:declined o>p o>q p>r q>r x>s" }),

  // Architecture
  T("arch1", "arch", "en", "S", `An architecture diagram: a "Web app" calls an "API", and the API talks to a "Postgres" database, labelled "SQL", and to "Redis", labelled "cache".`,
    { n: { a: "Web app", b: "API", c: "Postgres", d: "Redis" }, e: "a>b b>c:SQL b>d:cache", either: ["bc", "bd"] }),
  T("arch2", "arch", "zh", "S", "画一张部署图：“手机”访问“网关”，网关转发给“应用服务”，应用服务读写“数据库”。把“应用服务”和“数据库”放在一个标题为“内网”的框里，手机和网关在框外面。",
    { n: { a: "手机", b: "网关", c: "应用服务", d: "数据库" }, e: "a>b b>c c>d", in: { 内网: "c d" }, outside: "a b", either: ["cd"] }),
  T("arch3", "arch", "zh", "M", "画在线商店的架构：“浏览器”和“手机应用”都访问“网关”。网关分别调用“用户服务”、“商品服务”和“订单服务”。用户服务用“用户库”，商品服务用“商品库”，订单服务用“订单库”。订单服务还会把消息发到“消息队列”，连线上写“下单事件”，消息队列再推给“邮件服务”。",
    { n: { a: "浏览器", b: "手机应用", c: "网关", d: "用户服务", e: "商品服务", f: "订单服务", g: "用户库", h: "商品库", i: "订单库", j: "消息队列", k: "邮件服务" }, e: "a>c b>c c>d c>e c>f d>g e>h f>i f>j:下单事件 j>k" }),
  T("arch4", "arch", "en", "M", `Draw a cloud setup with two frames. The frame titled "Public subnet" holds "Load balancer" and "Bastion host". The frame titled "Private subnet" holds "App server 1", "App server 2" and "Primary DB". Outside both frames are "Visitors" and "Admin". Visitors reach the load balancer over "HTTPS". The load balancer sends traffic to both app servers. Both app servers use the primary DB. The admin connects to the bastion host over "SSH", and the bastion host reaches the primary DB.`,
    { n: { a: "Visitors", b: "Admin", c: "Load balancer", d: "Bastion host", e: "App server 1", f: "App server 2", g: "Primary DB" }, e: "a>c:HTTPS c>e c>f e>g f>g b>d:SSH d>g", in: { "Public subnet": "c d", "Private subnet": "e f g" }, outside: "a b" }),
  T("arch5", "arch", "en", "L", `Draw a data platform. "Web events", "Mobile events" and "Partner files" are the sources. The two kinds of events go into "Kafka"; partner files go into "Landing bucket". Kafka feeds "Stream job", and the landing bucket feeds "Batch job". Both jobs write to "Raw tables". Raw tables go through "dbt models" into "Clean tables". The clean tables feed "Dashboards", "Feature store" and "Weekly report". The feature store feeds "Training job", which publishes to "Model registry", which is loaded by "Prediction API". The prediction API is called by "Website", so draw that arrow from the website to the API, labelled "asks". "Airflow" starts the batch job and the dbt models; label both of these arrows "schedules".`,
    { n: { a: "Web events", b: "Mobile events", c: "Partner files", d: "Kafka", e: "Landing bucket", f: "Stream job", g: "Batch job", h: "Raw tables", i: "dbt models", j: "Clean tables", k: "Dashboards", l: "Feature store", m: "Weekly report", o: "Training job", p: "Model registry", q: "Prediction API", r: "Website", s: "Airflow" }, e: "a>d b>d c>e d>f e>g f>h g>h h>i i>j j>k j>l j>m l>o o>p p>q r>q:asks s>g:schedules s>i:schedules" }),
  T("arch6", "arch", "zh", "L", "画一套智能家居的结构图。“温度计”、“门磁”和“摄像头”都连到“家庭网关”，前两条线上写“Zigbee”，摄像头那条写“Wi-Fi”。家庭网关把数据送到“云端接入”，写“MQTT”。云端接入分别送到“规则引擎”和“设备状态库”。规则引擎触发“推送服务”和“控制服务”。推送服务通知“手机”。手机访问“开放接口”，开放接口读“设备状态库”，也调用“控制服务”。控制服务把命令发回“家庭网关”，写“命令”。家庭网关再控制“空调”、“灯”和“门锁”。摄像头还直接把录像存到“录像存储”，手机从“录像存储”看回放，写“回放”。",
    { n: { a: "温度计", b: "门磁", c: "摄像头", d: "家庭网关", e: "云端接入", f: "规则引擎", g: "设备状态库", h: "推送服务", i: "控制服务", j: "手机", k: "开放接口", l: "空调", m: "灯", o: "门锁", p: "录像存储" }, e: "a>d:Zigbee b>d:Zigbee c>d:Wi-Fi d>e:MQTT e>f e>g f>h f>i h>j j>k k>g k>i i>d:命令 d>l d>m d>o c>p j>p:回放", either: ["jp", "kg"] }),

  // Sequences
  T("seq1", "seq", "zh", "S", "画一张时序图，参与者是“用户”、“网站”、“支付平台”。依次是：用户对网站“下单”，网站对支付平台“请求付款”，支付平台对网站“付款成功”，网站对用户“显示订单”。",
    { n: { a: "用户", b: "网站", c: "支付平台" }, e: "a>b:下单 b>c:请求付款 c>b:付款成功 b>a:显示订单" }),
  T("seq2", "seq", "en", "S", `A sequence diagram with "Browser", "Server" and "Cache". The browser sends "GET /page" to the server. The server asks the cache "lookup". The cache answers the server "hit". The server answers the browser "200 OK".`,
    { n: { a: "Browser", b: "Server", c: "Cache" }, e: "a>b:GET_/page b>c:lookup c>b:hit b>a:200_OK" }),
  T("seq3", "seq", "en", "M", `A sequence diagram of logging in with a code. The participants are "User", "App", "Server" and "Mailer". The user tells the app "enter email". The app sends the server "request code". The server tells the mailer "send code". The mailer sends the user "email with code". The user tells the app "type code". The app sends the server "check code". The server answers the app "session token". The app tells the user "welcome". Show that the last three messages, from "check code" on, are repeated "until the code is right".`,
    { n: { a: "User", b: "App", c: "Server", d: "Mailer" }, e: "a>b:enter_email b>c:request_code c>d:send_code d>a:email_with_code a>b:type_code b>c:check_code c>b:session_token b>a:welcome", says: ["until the code is right"] }),
  T("seq4", "seq", "zh", "M", "画取快递的时序图，参与者是“快递员”、“快递柜”、“服务器”、“收件人”。快递员对快递柜“扫描包裹”，快递柜对服务器“上报入柜”，服务器对收件人“发送取件码”，收件人对快递柜“输入取件码”，快递柜对服务器“核对取件码”，服务器对快递柜“核对通过”，快递柜对收件人“打开柜门”。核对不对时，快递柜对收件人“提示重试”。请在图上标出两种情况：“取件码正确”和“取件码错误”。",
    { n: { a: "快递员", b: "快递柜", c: "服务器", d: "收件人" }, e: "a>b:扫描包裹 b>c:上报入柜 c>d:发送取件码 d>b:输入取件码 b>c:核对取件码 c>b:核对通过 b>d:打开柜门 b>d:提示重试", says: ["取件码正确", "取件码错误"] }),
  T("seq5", "seq", "zh", "L", "画点外卖的时序图，参与者依次是“顾客”、“外卖平台”、“支付”、“餐厅”、“骑手”。步骤：1 顾客对外卖平台“提交订单”；2 外卖平台对支付“创建付款”；3 支付对顾客“请求确认”；4 顾客对支付“确认付款”；5 支付对外卖平台“付款完成”；6 外卖平台对餐厅“推送订单”；7 餐厅对外卖平台“接单”；8 外卖平台对骑手“派单”；9 骑手对外卖平台“接受派单”；10 骑手对餐厅“到店取餐”；11 餐厅对骑手“交付餐品”；12 骑手对顾客“送达”；13 顾客对外卖平台“评价”；14 外卖平台对餐厅“结算”。",
    { n: { a: "顾客", b: "外卖平台", c: "支付", d: "餐厅", e: "骑手" }, e: "a>b:提交订单 b>c:创建付款 c>a:请求确认 a>c:确认付款 c>b:付款完成 b>d:推送订单 d>b:接单 b>e:派单 e>b:接受派单 e>d:到店取餐 d>e:交付餐品 e>a:送达 a>b:评价 b>d:结算" }),
  T("seq6", "seq", "en", "L", `A sequence diagram of a deploy. Participants, in order: "Developer", "GitHub", "CI", "Registry", "Cluster", "Slack". Messages, in order: the developer sends GitHub "push tag"; GitHub sends CI "webhook"; CI asks GitHub "clone"; GitHub answers CI "source"; CI sends the registry "push image"; the registry answers CI "digest"; CI sends the cluster "apply manifest"; the cluster asks the registry "pull image"; the registry answers the cluster "layers"; the cluster answers CI "rollout done"; CI sends the cluster "smoke test"; the cluster answers CI "healthy"; CI sends Slack "deploy succeeded"; Slack sends the developer "notification".`,
    { n: { a: "Developer", b: "GitHub", c: "CI", d: "Registry", e: "Cluster", f: "Slack" }, e: "a>b:push_tag b>c:webhook c>b:clone b>c:source c>d:push_image d>c:digest c>e:apply_manifest e>d:pull_image d>e:layers e>c:rollout_done c>e:smoke_test e>c:healthy c>f:deploy_succeeded f>a:notification" }),

  // Tables and classes
  T("er1", "er", "en", "S", `An entity relationship diagram with three tables. "Author" has the fields "id" and "name". "Book" has "id", "title" and "year". "Publisher" has "id" and "city". Join author and book with a line labelled "writes", and publisher and book with a line labelled "prints".`,
    { n: { a: "Author", b: "Book", c: "Publisher" }, f: { a: "id name", b: "id title year", c: "id city" }, e: "a-b:writes c-b:prints" }),
  T("er2", "er", "zh", "S", "画 ER 图，三张表：“班级”有字段“编号”和“名称”；“学生”有“学号”、“姓名”、“生日”；“老师”有“工号”和“姓名”。班级和学生之间连线，写“包含”；老师和班级之间连线，写“负责”。",
    { n: { a: "班级", b: "学生", c: "老师" }, f: { a: "编号 名称", b: "学号 姓名 生日", c: "工号 姓名" }, e: "a-b:包含 c-a:负责" }),
  T("er3", "er", "zh", "M", "画图书馆数据库的 ER 图。“读者”有“编号”、“姓名”、“电话”；“借阅”有“编号”、“借出日期”、“归还日期”；“馆藏”有“条码”、“位置”；“图书”有“书号”、“书名”、“页数”；“作者”有“编号”、“笔名”；“预约”有“编号”、“预约日期”。连线：读者和借阅“产生”，馆藏和借阅“被借”，图书和馆藏“拥有”，作者和图书“写作”，读者和预约“发起”，图书和预约“被约”。",
    { n: { a: "读者", b: "借阅", c: "馆藏", d: "图书", e: "作者", f: "预约" }, f: { a: "编号 姓名 电话", b: "编号 借出日期 归还日期", c: "条码 位置", d: "书号 书名 页数", e: "编号 笔名", f: "编号 预约日期" }, e: "a-b:产生 c-b:被借 d-c:拥有 e-d:写作 a-f:发起 d-f:被约" }),
  T("er4", "class", "en", "M", `A class diagram. "Vehicle" has the attributes "wheels" and "speed". "Car", "Bicycle" and "Truck" each inherit from Vehicle, so draw an inheritance arrow from each of them to Vehicle. Car has "doors", Bicycle has "gears" and Truck has "load". Truck and "Trailer" are joined by a plain line labelled "pulls". Trailer has "length".`,
    { n: { a: "Vehicle", b: "Car", c: "Bicycle", d: "Truck", e: "Trailer" }, f: { a: "wheels speed", b: "doors", c: "gears", d: "load", e: "length" }, e: "b>a c>a d>a d-e:pulls" }),
  T("er5", "er", "en", "L", `Draw the tables of a shop and the lines between them. Tables and fields: "Customer" ("id", "email", "phone"), "Address" ("id", "street", "zip"), "Order" ("id", "placed_at", "status"), "OrderLine" ("id", "quantity", "price"), "Product" ("id", "sku", "title"), "Category" ("id", "label"), "Payment" ("id", "method", "amount"), "Shipment" ("id", "carrier", "tracking"), "Review" ("id", "stars", "comment"), "Coupon" ("code", "percent"). Lines: Customer and Address "lives at", Customer and Order "places", Order and OrderLine "contains", Product and OrderLine "sold as", Category and Product "groups", Order and Payment "paid by", Order and Shipment "sent as", Customer and Review "writes", Product and Review "receives", Coupon and Order "applied to".`,
    { n: { a: "Customer", b: "Address", c: "Order", d: "OrderLine", e: "Product", f: "Category", g: "Payment", h: "Shipment", i: "Review", j: "Coupon" }, f: { a: "id email phone", b: "id street zip", c: "id placed_at status", d: "id quantity price", e: "id sku title", f: "id label", g: "id method amount", h: "id carrier tracking", i: "id stars comment", j: "code percent" }, e: "a-b:lives_at a-c:places c-d:contains e-d:sold_as f-e:groups c-g:paid_by c-h:sent_as a-i:writes e-i:receives j-c:applied_to" }),
  T("er6", "class", "zh", "L", "画类图。“员工”有属性“姓名”、“工号”。“全职员工”、“兼职员工”、“实习生”都继承自员工，各画一条从子类指向员工的继承箭头。全职员工有“月薪”，兼职员工有“时薪”，实习生有“学校”。“经理”继承自全职员工，有“级别”；“工程师”也继承自全职员工，有“专长”。另外，“部门”有“名称”，和员工之间用一条普通连线，写“包含”；“项目”有“代号”，和工程师之间用一条普通连线，写“参与”；“办公室”有“楼层”，和部门之间用一条普通连线，写“位于”。",
    { n: { a: "员工", b: "全职员工", c: "兼职员工", d: "实习生", e: "经理", f: "工程师", g: "部门", h: "项目", i: "办公室" }, f: { a: "姓名 工号", b: "月薪", c: "时薪", d: "学校", e: "级别", f: "专长", g: "名称", h: "代号", i: "楼层" }, e: "b>a c>a d>a e>b f>b g-a:包含 h-f:参与 i-g:位于" }),

  // Mind maps
  T("mind1", "mind", "en", "S", `A mind map with "Weekend" in the middle. Its branches are "Sport", "Cooking" and "Family". Under Cooking are "Soup" and "Bread".`,
    { n: { a: "Weekend", b: "Sport", c: "Cooking", d: "Family", e: "Soup", f: "Bread" }, e: "a-b a-c a-d c-e c-f" }),
  T("mind2", "mind", "zh", "S", "画思维导图，中心是“读书笔记”，分支是“摘抄”、“感想”、“行动”。“行动”下面有“写书评”和“推荐给朋友”。",
    { n: { a: "读书笔记", b: "摘抄", c: "感想", d: "行动", e: "写书评", f: "推荐给朋友" }, e: "a-b a-c a-d d-e d-f" }),
  T("mind3", "mind", "zh", "M", "画一张旅行计划的思维导图，中心是“云南旅行”。一级分支：“交通”、“住宿”、“景点”、“预算”。交通下面有“机票”、“高铁”；住宿下面有“古城民宿”、“青旅”；景点下面有“洱海”、“玉龙雪山”、“石林”；预算下面有“吃饭 800 元”、“门票 500 元”。",
    { n: { a: "云南旅行", b: "交通", c: "住宿", d: "景点", e: "预算", f: "机票", g: "高铁", h: "古城民宿", i: "青旅", j: "洱海", k: "玉龙雪山", l: "石林", m: "吃饭 800 元", o: "门票 500 元" }, e: "a-b a-c a-d a-e b-f b-g c-h c-i d-j d-k d-l e-m e-o" }),
  T("mind4", "mind", "en", "M", `A mind map with "Learn Go" in the middle. Branches: "Syntax", "Concurrency", "Tools", "Practice". Under Syntax: "Structs", "Interfaces". Under Concurrency: "Goroutines", "Channels (buffered)", "select". Under Tools: "go test", "pprof". Under Practice: "Write a CLI", "Read the stdlib".`,
    { n: { a: "Learn Go", b: "Syntax", c: "Concurrency", d: "Tools", e: "Practice", f: "Structs", g: "Interfaces", h: "Goroutines", i: "Channels (buffered)", j: "select", k: "go test", l: "pprof", m: "Write a CLI", o: "Read the stdlib" }, e: "a-b a-c a-d a-e b-f b-g c-h c-i c-j d-k d-l e-m e-o" }),
  T("mind5", "mind", "en", "L", `A mind map of a product launch, with "Launch" in the middle. Branches: "Product", "Marketing", "Sales", "Support", "Legal". Under Product: "Final build", "Known issues", "Rollback plan". Under Marketing: "Press", "Social", "Website". Under Press: "Embargo date", "Press kit". Under Website: "Landing page", "FAQ: pricing". Under Sales: "Price list", "Demo script". Under Support: "Help pages", "On-call rota". Under On-call rota: "Week 1", "Week 2". Under Legal: "Terms", "Privacy (GDPR)".`,
    { n: { a: "Launch", b: "Product", c: "Marketing", d: "Sales", e: "Support", f: "Legal", g: "Final build", h: "Known issues", i: "Rollback plan", j: "Press", k: "Social", l: "Website", m: "Embargo date", o: "Press kit", p: "Landing page", q: "FAQ: pricing", r: "Price list", s: "Demo script", t: "Help pages", u: "On-call rota", v: "Week 1", w: "Week 2", x: "Terms", y: "Privacy (GDPR)" }, e: "a-b a-c a-d a-e a-f b-g b-h b-i c-j c-k c-l j-m j-o l-p l-q d-r d-s e-t e-u u-v u-w f-x f-y" }),
  T("mind6", "mind", "zh", "L", "画一张健康生活的思维导图，中心是“健康”。一级分支：“饮食”、“运动”、“睡眠”、“心情”、“体检”。饮食下面：“少糖”、“多喝水”、“蔬菜”；蔬菜下面：“深色叶菜”、“菌菇”。运动下面：“有氧”、“力量”、“拉伸”；有氧下面：“跑步（每周三次）”、“游泳”。睡眠下面：“十一点前睡”、“不带手机上床”。心情下面：“写日记”、“见朋友”、“晒太阳”。体检下面：“每年一次”、“牙科”、“视力”。",
    { n: { a: "健康", b: "饮食", c: "运动", d: "睡眠", e: "心情", f: "体检", g: "少糖", h: "多喝水", i: "蔬菜", j: "深色叶菜", k: "菌菇", l: "有氧", m: "力量", o: "拉伸", p: "跑步（每周三次）", q: "游泳", r: "十一点前睡", s: "不带手机上床", t: "写日记", u: "见朋友", v: "晒太阳", w: "每年一次", x: "牙科", y: "视力" }, e: "a-b a-c a-d a-e a-f b-g b-h b-i i-j i-k c-l c-m c-o l-p l-q d-r d-s e-t e-u e-v f-w f-x f-y" }),

  // Kanban walls
  T("wall1", "wall", "zh", "S", "画一块看板，两列。“待办”列有卡片“买菜”、“修自行车”；“完成”列有卡片“交房租”。",
    { n: { a: "买菜", b: "修自行车", c: "交房租" }, in: { 待办: "a b", 完成: "c" } }),
  T("wall2", "wall", "en", "S", `A kanban wall with three columns. "To do" has the cards "Write tests" and "Update docs". "Doing" has "Fix login". "Done" has "Ship 1.2".`,
    { n: { a: "Write tests", b: "Update docs", c: "Fix login", d: "Ship 1.2" }, in: { "To do": "a b", Doing: "c", Done: "d" } }),
  T("wall3", "wall", "en", "M", `A kanban wall for a small team. Column "Ideas": "Dark mode", "Import from Notion", "Offline maps". Column "Next": "Faster search", "Undo for deletes". Column "In progress": "New onboarding", "Fix sync (iOS)". Column "Done": "Dutch translation", "Bigger tap targets", "Crash on launch".`,
    { n: { a: "Dark mode", b: "Import from Notion", c: "Offline maps", d: "Faster search", e: "Undo for deletes", f: "New onboarding", g: "Fix sync (iOS)", h: "Dutch translation", i: "Bigger tap targets", j: "Crash on launch" }, in: { Ideas: "a b c", Next: "d e", "In progress": "f g", Done: "h i j" } }),
  T("wall4", "wall", "zh", "M", "画装修进度看板，四列。“还没开始”：“定制衣柜”、“买窗帘”、“装灯”。“等材料”：“厨房台面”、“木地板”。“施工中”：“卫生间防水”、“刷墙（主卧）”。“已完成”：“水电改造”、“拆旧墙”、“换窗户”。",
    { n: { a: "定制衣柜", b: "买窗帘", c: "装灯", d: "厨房台面", e: "木地板", f: "卫生间防水", g: "刷墙（主卧）", h: "水电改造", i: "拆旧墙", j: "换窗户" }, in: { 还没开始: "a b c", 等材料: "d e", 施工中: "f g", 已完成: "h i j" } }),
  T("wall5", "wall", "zh", "L", "画一块内容排期看板，五列。“选题”：“春季穿搭”、“城市骑行”、“二手书店”、“夜跑装备”、“露营清单”。“采访中”：“面包师的一天”、“宠物医生”、“老钟表匠”。“写稿中”：“咖啡地图”、“地铁里的琴声”、“菜市场观察”、“旧相机复活”。“审稿”：“博物馆夜场”、“第一次滑雪”。“已发布”：“新年书单”、“冬泳俱乐部”、“手冲入门：三步”、“阳台种菜”、“周末木工”。",
    { n: { a: "春季穿搭", b: "城市骑行", c: "二手书店", d: "夜跑装备", e: "露营清单", f: "面包师的一天", g: "宠物医生", h: "老钟表匠", i: "咖啡地图", j: "地铁里的琴声", k: "菜市场观察", l: "旧相机复活", m: "博物馆夜场", o: "第一次滑雪", p: "新年书单", q: "冬泳俱乐部", r: "手冲入门：三步", s: "阳台种菜", t: "周末木工" }, in: { 选题: "a b c d e", 采访中: "f g h", 写稿中: "i j k l", 审稿: "m o", 已发布: "p q r s t" } }),
  T("wall6", "wall", "en", "L", `A kanban wall for a conference, with six columns. "Backlog": "Pick a theme", "Swag ideas", "Photo booth", "Live captions". "Waiting": "Venue contract", "Sponsor logos". "This week": "Open ticket sales", "Invite speakers", "Book caterer", "Plan B for rain". "Doing": "Website copy", "Badge design", "Budget v2". "Review": "Code of conduct", "Press release". "Done": "Choose date", "Hire AV crew", "Set up email", "Reserve hotel rooms (40)".`,
    { n: { a: "Pick a theme", b: "Swag ideas", c: "Photo booth", d: "Live captions", e: "Venue contract", f: "Sponsor logos", g: "Open ticket sales", h: "Invite speakers", i: "Book caterer", j: "Plan B for rain", k: "Website copy", l: "Badge design", m: "Budget v2", o: "Code of conduct", p: "Press release", q: "Choose date", r: "Hire AV crew", s: "Set up email", t: "Reserve hotel rooms (40)" }, in: { Backlog: "a b c d", Waiting: "e f", "This week": "g h i j", Doing: "k l m", Review: "o p", Done: "q r s t" } }),
  ...later,
  ...classes,
];

// What is changed in a diagram that is already there: 24 edits of 8 originals,
// and 8 of diagrams someone has arranged by hand.
const E = (id, of, op, key, placed) => ({ id, of, op, ...key, placed: !!placed });
export const edits = [
  E("rename1", "flow3", "rename", { node: "h", text: "转人工处理" }),
  E("rename2", "flow6", "rename", { node: "i", text: "On-site interview" }),
  E("rename3", "arch5", "rename", { node: "k", text: "BI reports" }),
  E("rename4", "arch6", "rename", { node: "h", text: "消息中心" }),
  E("insert1", "flow4", "insert", { edge: "h>i", node: "zz", text: "Build the app" }),
  E("insert2", "flow5", "insert", { edge: "o>p", node: "zz", text: "检查有没有损坏" }),
  E("insert3", "arch3", "insert", { edge: "j>k", node: "zz", text: "通知服务" }),
  E("insert4", "arch5", "insert", { edge: "o>p", node: "zz", text: "Model tests" }),
  E("delete1", "flow3", "remove", { node: "e" }),
  E("delete2", "flow4", "remove", { node: "e" }),
  E("delete3", "arch5", "remove", { node: "f" }),
  E("delete4", "flow5", "remove", { node: "o" }),
  E("move1", "flow3", "redirect", { edge: "h>g", to: "i" }),
  E("move2", "flow6", "redirect", { edge: "m>c", to: "a" }),
  E("move3", "arch3", "redirect", { edge: "b>c", to: "d" }),
  E("move4", "arch6", "redirect", { edge: "j>p", to: "e" }),
  E("color1", "flow4", "color", { node: "h", color: "green" }),
  E("color2", "flow5", "color", { node: "g", color: "red" }),
  E("color3", "arch1", "color", { node: "c", color: "blue" }),
  E("color4", "arch6", "color", { node: "d", color: "yellow" }),
  E("label1", "flow6", "label", { edge: "l>m", label: "all good" }),
  E("label2", "flow5", "label", { edge: "j>m", label: "箱子贴好标签" }),
  E("label3", "arch3", "label", { edge: "c>f", label: "gRPC" }),
  E("label4", "arch1", "label", { edge: "a>b", label: "JSON" }),
  E("placed1", "flow3", "rename", { node: "d", text: "上门取件" }, true),
  E("placed2", "arch5", "rename", { node: "m", text: "Monthly report" }, true),
  E("placed3", "flow4", "color", { node: "c", color: "red" }, true),
  E("placed4", "arch6", "color", { node: "g", color: "blue" }, true),
  E("placed5", "flow6", "label", { edge: "o>p", label: "by IT" }, true),
  E("placed6", "arch3", "label", { edge: "d>g", label: "读写" }, true),
  E("placed7", "arch5", "remove", { node: "m" }, true),
  E("placed8", "flow5", "remove", { node: "i" }, true),
];

// parts reads the lines of a key.
export const parts = (e) =>
  (e || "").split(" ").filter(Boolean).map((w) => {
    const [, from, way, to, label] = /^(\w+)([>-])(\w+)(?::(.+))?$/.exec(w);
    return { from, to, directed: way === ">", label: (label || "").replace(/_/g, " ") };
  });

const zh = { green: "绿色", red: "红色", blue: "蓝色", yellow: "黄色" };
const q = { zh: (s) => `“${s}”`, en: (s) => `"${s}"` };

// edited is a key after its edit, and how the edit is asked for.
export function edited(edit) {
  const base = drawings.find((d) => d.id === edit.of);
  const l = base.lang, s = q[l], t = (k) => s(base.n[k]);
  const lines = parts(base.e), key = { ...base, ask: "", n: { ...base.n }, fills: { ...fills(base) } };
  const [ef, et] = (edit.edge || "").split(">"), at = lines.findIndex((x) => x.from === ef && x.to === et);
  if (edit.edge && at < 0) throw new Error(edit.id);
  let ask;
  const o = edit.op;
  if (o === "rename") { key.n[edit.node] = edit.text; ask = l === "zh" ? `把${t(edit.node)}改成${s(edit.text)}。` : `Rename ${t(edit.node)} to ${s(edit.text)}.`; }
  if (o === "insert") {
    if (lines[at].label) throw new Error(edit.id);
    key.n[edit.node] = edit.text;
    lines.splice(at, 1, { from: ef, to: edit.node, directed: true, label: "" }, { from: edit.node, to: et, directed: true, label: "" });
    ask = l === "zh" ? `在${t(ef)}和${t(et)}之间加一步${s(edit.text)}。` : `Add a step ${s(edit.text)} between ${t(ef)} and ${t(et)}.`;
  }
  if (o === "remove") {
    const a = lines.filter((x) => x.to === edit.node), b = lines.filter((x) => x.from === edit.node);
    if (a.length !== 1 || b.length > 1 || a[0].label || (b[0] && b[0].label)) throw new Error(edit.id);
    delete key.n[edit.node]; delete key.fills[edit.node];
    const i = lines.indexOf(a[0]);
    if (b[0]) { lines.splice(lines.indexOf(b[0]), 1); lines[lines.indexOf(a[0])] = { ...a[0], to: b[0].to }; ask = l === "zh" ? `删掉${t(edit.node)}，让${t(a[0].from)}直接连到${t(b[0].to)}。` : `Remove ${t(edit.node)}, so that ${t(a[0].from)} leads straight to ${t(b[0].to)}.`; }
    else { lines.splice(i, 1); ask = l === "zh" ? `删掉${t(edit.node)}和连到它的线。` : `Remove ${t(edit.node)} and the arrow to it.`; }
  }
  if (o === "redirect") { lines[at] = { ...lines[at], to: edit.to }; ask = l === "zh" ? `把从${t(ef)}到${t(et)}的箭头改成指向${t(edit.to)}${lines[at].label ? "，线上的文字不变" : ""}。` : `Make the arrow from ${t(ef)} to ${t(et)} point to ${t(edit.to)} instead${lines[at].label ? ", with the same label" : ""}.`; }
  if (o === "color") { key.fills[edit.node] = edit.color; ask = l === "zh" ? `把${t(edit.node)}的底色改成${zh[edit.color]}。` : `Make the fill of ${t(edit.node)} ${edit.color}.`; }
  if (o === "label") { if (lines[at].label) throw new Error(edit.id); lines[at] = { ...lines[at], label: edit.label }; ask = l === "zh" ? `给从${t(ef)}到${t(et)}的箭头加上文字${s(edit.label)}。` : `Label the arrow from ${t(ef)} to ${t(et)} ${s(edit.label)}.`; }
  key.e = lines;
  return { key, ask, base };
}

// The originals of the edits have two colored nodes, so that colors can be lost.
export function fills(d) {
  const k = Object.keys(d.n);
  return { [k[0]]: "purple", [k[k.length - 1]]: "orange" };
}
