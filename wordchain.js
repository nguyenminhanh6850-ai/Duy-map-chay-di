/* Nối Từ Độc Quyền (Việt - Anh). Nạp SAU game.js. */
(function () {
  'use strict';
  const GB = window.GameBridge;
  if (!GB) return;

  const ROOT = 'wordchain_rooms';
  const TURN_SEC = 30;
  const TICKET = 5000, RESCUE = 5000, BRIBE = 7500, MAX_WRONG = 3, CRYSTAL_LIMIT = 5;
  const K_DAY = 'wc_crystal_day', K_TICKET = 'wc_ticket', K_PAID = 'wc_rewarded';

  const EXCLUSIVE_WORDS = ('duy-mập trọng-sét trọng-noble trọng-riding mu-rát tô-duy duy-quân-đội duy-rambo triều-prime tân-nika phát ông-hai bùi-bằng ryomen-nguyện nguyện messi-văn-phòng việt tiến quang dương-tào sò-nui bia-333 erica-field dark-forest night-city khỏi-nhoerrr chân-lý').split(' ');

  const EN = `apple ant animal arm art air angel area ask autumn
    ball banana bear bird book boat box bread bus baby back bag bed bell blue
    cat car cake cap cow cup city cloud coin corn cook clock chair camera
    dog door duck day desk doll dream drum dance dark dinner
    egg eagle ear earth east eight elephant engine eye end energy
    fish fan farm fire flag flower fly food foot fox frog fun
    game gate gift girl goat gold grass green guitar glass garden ghost
    hat hand head heart hen hill home horse house hot hero honey hair
    ice idea ink iron island insect image
    jam jar jeep job juice jump jungle jacket
    key king kite kitten knee knife knight
    lamp leaf leg lemon lion lip love lunch light lake
    map man milk monkey moon mouse mouth music magic
    nail name neck nest net night nose note number north
    ocean oil old one onion orange owl open ox
    pan pen pig pink pizza plane plant park paper pear
    queen quick quiet quiz
    rabbit rain rat red rice ring river road robot rock room rose
    sea seed ship shoe shop sky snake snow song star sun sugar salt
    table tail tea teacher tiger toy train tree turtle taxi tooth
    umbrella uncle under uniform unit up
    van vase village violin voice vest
    wall water wave way week wind window wolf wood word world
    yard year yellow yes yoga young
    zebra zero zone zoo ice-cream hot-dog`;

  const VI = `ăn áo anh ếch ong ô
    bàn bò bơi bút cá cam cây chó chim cơm cửa
    dao dê dưa đá đèn đất đường gà gạo ghế gió gối
    hoa hổ hồ heo hát khỉ khế kem kiến lá lợn lúa lửa
    mèo mẹ mưa mây mắt mũi nhà nai nón núi nước nghe ngủ
    rắn rau rồng ruộng sách sao sen sông sữa
    tai táo tay thỏ thuyền tôm trăng trâu voi vịt vở vườn xe xanh xoài yêu yến
    cà-phê xúc-xích bóng-đá bánh-mì bánh-chưng bàn-ghế bầu-trời biển-cả
    cá-heo cầu-thủ chăm-chỉ con-người cơm-tấm
    dưa-hấu du-lịch đại-học đá-banh đồng-hồ điện-thoại
    gia-đình giáo-viên hạnh-phúc học-sinh học-tập hoa-hồng hy-vọng
    kẹo-ngọt khoa-học không-khí lập-trình lớp-học
    máy-bay máy-tính mặt-trời mùa-xuân mì-tôm
    nhà-cửa nhân-vật ngôi-sao nghỉ-ngơi nước-mắm
    ô-tô ông-bà phở-bò phim-ảnh quả-táo quê-hương
    rau-muống sách-vở sân-trường sinh-viên
    tình-bạn thời-gian thành-phố trà-sữa trò-chơi tủ-lạnh
    ước-mơ văn-hóa vui-vẻ xe-đạp xe-máy xin-chào yêu-thương ăn-uống
    anh-em âm-nhạc ánh-sáng em-bé im-lặng ít-ỏi
    giày-dép hộp-bút khăn-giấy năm-mới người-yêu nhà-hàng công-viên chiến-thắng`;

  const EN_MORE = `
    actor adult advice afford afraid afternoon age agree ahead album alive allow
    alone along already always amazing amount ancient anger angle ankle announce
    answer anxiety apart apologize appeal appear appetite applaud approach approve
    arch architect argue arise army arrange arrest arrival arrow artist aside asleep
    assist assume athlete attack attempt attend attitude attract aunt author autumn
    avenue average avoid awake award aware awesome awful
    background bacon badge balance balcony bamboo banana band bandage bank barber
    barely bargain bark barn barrel base basic basket bath battery battle beach
    beam bean beard beast beat beauty become beef beer before begin behave behind
    belief belong below belt bench bend beneath benefit berry beside best better
    between beyond bicycle big bike bill billion bin biology bird birth biscuit
    bite bitter black blade blame blank blanket blast bleed blend bless blind
    block blonde blood bloom blossom blow board boast body boil bold bomb bone
    bonus book border boring borrow boss both bottle bottom bounce bound bow
    bowl brain branch brand brave break breeze brick bridge brief bright bring
    broad broken brother brown brush bubble bucket budget build bullet bunch
    burn burst bury bush business busy butter butterfly button buy
    cabin cable cage calendar call calm camel camp canal cancel candle candy
    canvas canyon capable capital captain capture card care career careful carpet
    carrot carry cartoon case cash castle casual catch category cattle cause cave
    ceiling celebrate cell center century cereal certain chain chair chalk champion
    chance change channel chaos chapter character charge charity charm chart chase
    cheap cheat check cheek cheer cheese chef chemical cherry chest chicken chief
    child childhood chill chimney chin chip chocolate choice choose chop chorus
    church circle citizen claim clap class classic classroom clean clear clerk
    clever click client cliff climate climb clinic clip clock close cloth clothes
    cloud clown club clue coach coal coast coat coffee cold collar collect college
    colony color column combine come comfort command comment common community
    company compare compass compete complain complete complex concert condition
    conduct confirm confuse connect conquer conscious consider consist constant
    construct consult consume contact contain content contest context continue
    contract control convert cook cookie cool copper copy core corn corner
    correct cost cotton couch cough could council count country couple courage
    course court cousin cover crab crack craft crash crazy cream create creature
    credit crew cricket crime crisis crisp critic crop cross crowd crown cruel
    crush cry crystal cube culture cup cupboard curious current curtain curve
    custom customer cut cute cycle
    dad daily damage damp dance danger dare dark data date daughter dawn
    dead deal dear death debate debt decade decide decision declare decorate
    decrease deep deer defeat defend define degree delay delete delicate deliver
    demand demonstrate dentist deny depart depend deposit depth describe desert
    design desire desk destroy detail detect develop device devil devote diamond
    diary dictionary die diet differ difficult dig digital dignity dimension
    dining dinner dinosaur direct direction director dirt dirty disagree disappear
    disaster disc discipline discover discuss disease dish disk dismiss display
    distance distinct distribute district disturb dive divide divorce doctor
    document dog dolphin domain domestic donate donkey double doubt down dozen
    draft dragon drain drama draw drawer dream dress drift drill drink drive
    drop drought drown drug drum dry duck due dull during dust duty dynamic
    each eager eagle early earn earth earthquake east easy eat echo economy
    edge edit educate effect effort egg eight either elbow elder elect electric
    element elephant elevator else email embarrass emerge emotion emphasis employ
    empty enable encounter encourage end enemy energy enforce engage engine
    enjoy enormous enough ensure enter entertain entire entrance entry envelope
    environment episode equal equip era error escape essay essential establish
    estate estimate eternal ethic evaluate even evening event eventually ever
    every everybody everyday everyone everything everywhere evidence evil exact
    examine example exceed excellent except exchange excite excuse execute
    exercise exhaust exhibit exist exit expand expect expense expensive experience
    experiment expert explain explode explore export expose express extend
    extra extraordinary extreme eye
    fabric face facility fact factor factory fade fail failure faint fair
    faith fall false fame familiar family famous fan fancy fantastic far farm
    farmer fashion fast fat fate father fault favor favorite fear feast feather
    feature february federal fee feed feel feeling female fence festival fetch
    fever few fiber fiction field fierce fifteen fifth fifty fight figure file
    fill film final finally finance find fine finger finish fire firm first
    fish fisherman fit five fix flag flame flash flat flavor flee flesh flight
    float flood floor flour flow flower flu fluid fly focus fog fold folk follow
    food fool foot football for forbid force forecast foreign forest forever
    forget forgive fork form formal format former formula forth fortunate fortune
    forty forward fossil foster found foundation fountain four fourth fox frame
    free freedom freeze frequent fresh friend friendly friendship frighten frog
    from front frost frown fruit fry fuel fulfill full fun function fund funny
    fur furniture further future
    gain galaxy gallery game gang gap garage garbage garden garlic gas gate
    gather gaze gear gender general generate generous genius gentle gentleman
    genuine geography gesture ghost giant gift gifted giggle ginger giraffe
    girl give glad glance glass globe gloom glory glove glow glue go goal goat
    god gold golden golf good goodbye goods goose gossip govern government
    grab grace grade gradual grain grand grandfather grandmother grant grape
    graph grasp grass grateful grave gravity gray great green greet grief
    grill grin grind grip grocery ground group grow growth guarantee guard
    guess guest guide guilt guitar gun guy gym
  `;
  const VI_MORE = `
    ác ảnh ảo ầm ấm ẩm ấp âu
    bà bác bạc bài bản bảng báo bão bát bay bắc bắn bằng bắt bận bầu bẫy
    bè bé béo bếp bên bền bệnh bia biển biết biểu bình bóng bỏ bò bọc bọn
    bóng bột bờ bớt bụi bún buồn buồng bước bưởi bướm
    cá cách cải cảm cành cảnh cao cát cày cắt cầm cần cấp câu cầu cây cha
    chải chạm chán chanh chào cháu chạy chắc chắn chắt châm chậm chân chất
    chậu che chè chém chén chèo chép chết chia chiều chim chín chính chịu
    chó chọn chồng chợ chơi chung chuỗi chuột chuối chuyển chuyện chưa chứa
    chức chứng chương cỏ có cọ còi còn chọn chống chờ chở chơi chú chủ chúc
    chuẩn chúc chung cùng cứng cứu
    da dài dại dàn dạng danh dao dạy dày dắt dầm dẫn dâng dấu dây dậy dễ
    di dì đĩa điểm điện điều định đỏ đó đọc đón đóng dòng dọn dồi dội dơ
    dù dùng duyên dừa dưới dương đắt đắng đầm đậm đắp đất đầu đầy đẩy
    đẹp đêm đếm đến đều đểu đi địa điểm điện điều đỉnh định đo đỏ đón
    đông đồng động đống đời đơn đũa đùa đục đúng đuổi đuôi đường được
    em ép ếch êm
    gà gác gạch gái gánh gạo gãy gắn gặp gắt gấu gậy ghế ghi ghét gia giá
    già giải giảm giản giao giáo giàu giấy giận giấu giày gió giỏi giọt giỏ
    giờ giới giũa giúp giữ giữa gốc gối gội gồm gỗ gốm gửi gương
    hà hạ hai hài hại ham hàn hàng hành hạnh hạt hay hằng hầm hấp hầu
    hậu hè hẹn heo hết hiểu hiện hiệp hình hoa hòa hóa họa hoài hoàn hoàng
    học hỏi hỏng hồ hổ hộ hồi hội hôm hồn hồng hợp hơi hơn hợp hứa hương
    hướng hưởng hữu
    im in ít
    kè kẻ kém khen khéo khẽ khi khí khách khăn khắt khâu khen khiên khiến
    kho khó khoa khoai khoan khoáng khỏe khoeo khói khỏi khôn không khô khổ
    khối khổng khu khúc khuyên khuyến
    là lá lạ lạc lại làm làng lạnh lãnh lao lào lạt lau lay lắc lắng lắp
    lập lâu lầu lấy lẫy lẻ leo lén lèo lép lết lên lệnh lịch liên liền
    liệu lo lọ loa loài loan loãng lòng lỏng lối lông lồng lớp lợi lớn lợn
    luật lúc lui lùi lùm lùn lúng luộc luôn lướt lượng lưu lý
    mà má mạ mạch mai mái mang màng mạng mạnh mát màu máu may mắn mặc
    mặn măng mắt mặt mâm mầm mẩn mật mẫu mẹ mèo méo mềm mệt mi mì mía
    miền miệng minh mịn mùa mua mục mùi múi mũi mừng mượn mướp mứt
    na nà nạc nai nải nam nấm nâng nấp nấu nay nảy năm nắng nặng nắm
    nâng ném nên nền nếu nêu ngày ngay ngắn ngắt ngâm ngầm ngẩn ngập ngất
    nghề nghệ nghỉ nghĩ nghiêm nghiên nghiện nghèo ngõ ngọc ngọn ngọt ngồi
    ngốc ngỗng ngu ngủ ngụ nguồn nguyên nguyệt ngửi người ngựa ngực
    nhà nhạc nhai nhạt nhảy nhầm nhân nhận nhập nhất nhặt nhầm nhẹ nhện
    nhiều nhiệm nhiên nhiệt nhớ nhờ nhổ nhộn nhuộm như nhựa nhưng
    niềm niên nhỏ nhọn ngọt nói nón nóng nổi nội nông nồng núi nuôi nước
    oai ốm ồn ông ở ớt
    pha phá phai phải phản phát phật phép phí phía phiên ph phổi phong
    phòng phố phơi phủ phụ phúc phục phương phượng
    quà quá qua quạ quai quái quan quán quang quàng quanh quay quặn quân
    quần quất quê quên quét quý quyền quyển quyết
    ra rà rả rác rách rải rảnh rào ráo rạp rau rày rắn răng rặng râm rậm
    rất râu rèn réo rễ rết riêng riềng rõ rò rọi rong ròng rộng rơi rơm
    rời rợn ru rủ rua rùa rung ruồi ruột rút rừng rước rượu
    sa sả sách sạch sai sài sải sang sáng sành sào sáo sát sau sâu sậy
    sen sẻ sẽ xem sét sẹo sợi sơn sớm sườn sữa sức sưng sưởi
    ta tà tả tác tách tai tài tại tạm tán tàn tang tạnh táo tào tàu tay
    tắc tắm tặng tắt tâm tầm tấm tận tập tất tây tẩy tế tên tết thêm theo
    thép thề thể thế thi thì thí thích thiên thiền thiện thiết thiếu thiều
    thịt thỏ thọ thỏa thoải thoát thói thon thông thống thời thơm thợ thu
    thù thú thua thuận thuế thuốc thuộc thủy thuyền thuyết thư thử thứ
    thức thực thương thường thưởng
    tia tía tích tiêm tiên tiền tiếng tiếp tiết tiêu tiểu tìm tin tình
    tỉnh tính tít to tò tòa toán tóc tỏi tóm tròn trong trồng trời trơn
    trở trợ trưa trước trường trưởng tượng
    uống ướt
    và vá vả vác vai vài vải ván vàng vang vào vay văn vắng vắt vần
    vật vây vậy vẽ vé vẹn vết vì vị việc viên việt vinh vĩnh vò vỏ
    vòng vội vớ vợ với vốn vông vỗ vội vàng vui vùng vườn vượt
    xa xả xác xám xanh xào xảo xát xâu xây xấu xe xé xem xén xếp xế
    xin xịn xing xíu xoài xoắn xóc xóm xong xôi xông xốp xu xù xua xúc
    xui xung xuống xương
    yên yến yêu yếu
    an-toàn áo-dài áo-khoác áo-mưa ánh-trăng ẩm-thực âm-thanh ấn-tượng
    bà-con bác-sĩ bạc-hà bài-học bài-tập bản-đồ bản-thân bạn-bè bạn-thân
    bánh-bao bánh-cuốn bánh-kem bánh-tráng bánh-xèo bao-la bảo-hiểm bảo-vệ
    bão-táp bát-đũa bắc-cực bắn-cung bằng-lòng bắt-đầu bận-rộn bầu-cử
    bệnh-viện bí-mật bí-ngô biên-giới biến-đổi biểu-tượng bình-an bình-minh
    bình-thường bóng-bàn bóng-chuyền bóng-rổ bộ-đội bồ-câu bố-mẹ bội-bạc
    bông-hoa bún-bò bún-chả buổi-sáng buổi-tối buổi-trưa bức-tranh bưu-điện
    cá-chép cá-mập cá-ngừ cá-sấu cá-thu cá-vàng cà-chua cà-rốt cà-tím
    cách-mạng cải-thiện cảm-giác cảm-ơn cảm-xúc cảnh-đẹp cảnh-sát cánh-cửa
    cánh-đồng cao-nguyên cao-tốc cặp-sách cắt-tóc cầm-tay cần-cù cấp-cứu
    câu-cá câu-chuyện câu-hỏi cầu-vồng cây-cối cây-xanh cha-mẹ chăm-sóc
    chân-thành chất-lượng châu-âu châu-á che-chở chè-đậu chén-bát chiều-tà
    chim-cánh-cụt chim-sẻ chính-phủ chính-xác chịu-khó chó-mực chọn-lọc
    chợ-nổi chơi-đùa chủ-nhật chủ-tịch chuẩn-bị chung-cư chúng-ta chuyên-gia
    chuyển-động chương-trình có-ích cỏ-cây cọ-vẽ con-cá con-chó con-đường
    con-gái con-kiến con-mèo con-người con-số con-sông con-trai con-vật
    công-nghệ công-nhân công-ty công-việc cổ-tích cố-gắng cơ-hội cơ-thể
    cơm-chiên cơm-gà cơm-rang cua-biển cuộc-sống cuối-tuần cửa-hàng cửa-sổ
    cưới-hỏi cường-quốc
    da-dẻ dài-hạn danh-lam danh-sách dao-kéo dạy-học dãy-núi dẫn-đầu
    dấu-hiệu dây-chuyền dễ-dàng di-chuyển di-sản diễn-viên điều-hòa điều-kiện
    đá-bóng đá-quý đa-dạng đặc-biệt đặc-sản đại-dương đại-hội đàn-bầu
    đàn-ghi-ta đàn-ông đàn-tranh đàng-hoàng đánh-bắt đánh-cá đánh-đàn
    đào-tạo đạo-đức đất-nước đầu-bếp đầu-tiên đầu-tư đầy-đủ đèn-đỏ
    đèn-lồng đèn-pin đẹp-trai đêm-khuya điểm-số điện-ảnh điện-lạnh điện-nước
    điều-tra đình-làng định-hướng đỏ-thắm đón-tiếp đóng-góp đồng-bằng
    đồng-đội đồng-hương đồng-nghiệp đồng-ruộng động-lực động-vật đơn-giản
    đức-tính đừng-quên đường-phố đường-ray đường-sắt
    em-gái em-trai em-út
    gà-rán gà-trống gạch-men gái-đẹp gánh-hàng gạo-nếp gạo-tẻ gắn-kết
    gặp-gỡ gấu-bắc-cực gấu-trúc ghế-đá ghi-chép ghi-nhớ gia-súc giá-trị
    giải-pháp giải-thưởng giải-trí giám-đốc giản-dị giao-thông giáo-dục
    giàu-có giấy-ăn giấy-bạc giận-dữ giày-thể-thao gió-mùa giọt-nước
    giới-thiệu giúp-đỡ giữ-gìn gương-mặt
    hà-mã hà-nội hạ-long hải-âu hải-phòng hải-sản hàm-răng hàn-quốc
    hàng-hóa hành-động hành-khách hành-lý hành-tinh hạnh-phúc hạt-dẻ
    hạt-giống hạt-tiêu hát-hò hằng-ngày hấp-dẫn hậu-quả hè-phố hẹn-hò
    hiểu-biết hiện-đại hiện-tại hiệu-quả hình-ảnh hình-học hoa-cúc hoa-đào
    hoa-lan hoa-mai hoa-sen hòa-bình hóa-học hoàn-hảo hoàn-thành hoàng-hôn
    hoạt-động học-bổng học-đường học-giả hỏi-thăm hồ-bơi hồ-gươm hỗ-trợ
    hội-chợ hội-nghị hôm-nay hôm-qua hồng-hà hợp-tác hơi-thở hướng-dẫn
    hương-vị hy-sinh
    im-ắng in-ấn ít-nhiều
    kế-hoạch kết-quả kết-thúc kêu-gọi khách-hàng khách-sạn khám-phá khăn-quàng
    khăn-tay khéo-léo khiêm-tốn khó-khăn khoa-học khoai-lang khoai-tây
    khỏe-mạnh khổng-lồ khu-vực khuyến-khích kỷ-luật kỷ-niệm kỹ-năng kỹ-sư
    lạc-đà lạc-quan lái-xe làng-quê lãnh-đạo lao-động lặn-biển lắng-nghe
    lập-trình-viên lâu-đài lễ-hội lịch-sử liên-hệ liên-tục linh-hoạt
    lo-lắng loài-vật lòng-tốt lối-sống lồng-đèn lời-nói lợi-ích lớp-trưởng
    lục-địa luật-sư lương-thực lý-do lý-thuyết lý-tưởng
    mà-nếu máy-ảnh máy-giặt máy-lạnh máy-quay máy-tính-bảng may-mắn
    mặc-cả măng-cụt mắt-kính mặt-bằng mặt-hoa mặt-nạ mầm-non mật-ong
    mẫu-giáo mẹ-hiền mèo-con mềm-mại mệt-mỏi mì-gói mì-quảng miễn-phí
    minh-bạch mùa-đông mùa-hè mùa-màng mùa-thu mua-sắm mục-tiêu mùi-vị
    mũi-tên mưa-bão mưa-rào mười-một mỹ-thuật
    năng-động năng-lượng nắng-ấm nắm-tay năm-ngoái nâng-cao nấu-ăn
    nét-đẹp nên-thơ ngày-mai ngày-xưa ngăn-nắp ngọc-trai ngọt-ngào
    ngôi-nhà ngôn-ngữ nguồn-nước nguyên-liệu nguyệt-thực người-lớn
    người-mẫu người-thân ngựa-vằn nhà-báo nhà-bếp nhà-cửa nhà-ga nhà-hát
    nhà-khoa-học nhà-máy nhà-sách nhà-thơ nhà-trường nhà-văn nhạc-cụ
    nhân-dân nhân-loại nhân-viên nhật-bản nhẹ-nhàng nhiệt-độ nhiệt-tình
    nhiều-màu nhiệm-vụ nhớ-nhung nhu-cầu nhựa-đường niềm-tin niềm-vui
    nông-dân nông-nghiệp nông-thôn nội-dung nổi-tiếng núi-lửa nước-biển
    nước-cam nước-dừa nước-lọc nước-mát nước-ngọt nước-suối
    ô-nhiễm ổn-định ông-cha ông-trời
    phát-minh phát-triển phân-tích phấn-đấu phở-gà phong-cảnh phong-tục
    phòng-học phòng-khách phòng-ngủ phố-cổ phụ-huynh phụ-nữ phúc-lợi
    phương-án phương-hướng phương-pháp phương-tiện
    quà-tặng quá-khứ quá-trình quan-hệ quan-sát quan-tâm quản-lý quang-cảnh
    quảng-cáo quân-đội quần-áo quần-đảo quê-nhà quy-định quy-tắc quyền-lợi
    quyết-định quyết-tâm
    rác-thải rạng-đông rau-cải rau-củ rau-xanh rắn-hổ-mang răng-khểnh
    rạp-chiếu-phim rèm-cửa rõ-ràng rộng-lớn rơi-vãi rơm-rạ rùa-biển
    rừng-già rừng-rậm rượu-vang
    sa-mạc sạch-sẽ sáng-sủa sáng-tạo sản-phẩm sản-xuất sân-bay sân-chơi
    sân-khấu sân-vận-động sâu-sắc sắc-đẹp sắt-đá sinh-hoạt sinh-nhật
    sinh-sống sinh-vật sổ-tay sông-hồng sông-mê-kông sống-động sợi-chỉ
    sơn-tùng sức-khỏe sức-mạnh sương-mù sữa-chua sữa-đậu-nành sữa-tươi
    tài-năng tài-nguyên tài-sản tài-xế tạm-biệt tàn-nhẫn tâm-hồn tâm-lý
    tập-luyện tập-thể tất-cả tây-nguyên tế-bào tên-lửa thể-dục thể-hiện
    thể-thao thế-giới thế-hệ thêm-nữa thiên-nhiên thiên-tài thiên-thần
    thiện-nguyện thiết-bị thiết-kế thiếu-nhi thông-minh thông-tin thời-khóa-biểu
    thời-sự thời-tiết thời-trang thơm-ngon thủ-đô thủ-môn thu-hoạch
    thư-giãn thư-viện thử-thách thực-hành thực-phẩm thực-tế thương-hiệu
thương-yêu thường-xuyên thưởng-thức tia-nắng tiệc-tùng tiên-tiến
tiền-bạc tiếng-anh tiếng-cười tiếng-nói tiếng-việt tiêu-chuẩn tìm-kiếm
tình-cảm tình-nguyện tình-yêu tỉnh-táo tính-cách tổ-chức tổ-quốc
tốc-độ tôi-luyện tôn-trọng tổng-thống tốt-bụng trà-chanh trà-đào
trái-cây trái-đất trái-tim trang-trại trang-trí tranh-ảnh trách-nhiệm
trắng-tinh trân-trọng trận-đấu trẻ-em trẻ-trung tri-thức trí-nhớ
trí-tuệ trình-độ trò-chuyện trong-sáng trồng-trọt trung-học trung-tâm
trung-thực truyền-thống trường-học trưởng-thành tượng-đài tương-lai
tươi-cười tươi-đẹp tuyệt-vời tự-do tự-hào tự-nhiên tự-tin
ước-tính ưu-điểm ưu-tiên
vải-thiều vạn-vật văn-học văn-minh văn-nghệ văn-phòng vầng-trăng
vận-động-viên vật-chất vật-lý vệ-sinh vé-số vì-sao vi-tính việt-nam
vinh-quang vĩnh-viễn võ-thuật vòng-tay vui-chơi vui-mừng vùng-biển
vùng-núi vườn-hoa vườn-thú
xa-xôi xác-định xám-xịt xanh-biếc xanh-lá xe-buýt xe-cứu-hỏa xe-đạp-điện
xe-hơi xe-khách xe-lửa xe-tải xe-tăng xem-phim xí-nghiệp xin-lỗi
xinh-đẹp xôi-gấc xôi-xéo xóm-làng xu-hướng xuất-khẩu xuất-sắc
xúc-động xây-dựng xương-rồng
y-tế yên-bình yên-tĩnh yêu-cầu yêu-đời yêu-quý yếu-điểm
`;

  const norm = (w) => String(w).normalize('NFC').trim().toLowerCase();
  const normalizeChar = (ch) => String(ch || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('đ', 'd');
  const letters = (w) => w.match(/\p{L}/gu) || [];
  const firstChar = (w) => normalizeChar(letters(w)[0]);
  const lastChar = (w) => normalizeChar(letters(w).pop()); // bỏ qua số: bia-333 -> a
  const DICT = new Set([EN, VI, EN_MORE, VI_MORE].join(' ').split(/\s+/).concat(EXCLUSIVE_WORDS).map(norm).filter(Boolean));

  // Chuỗi gõ bừa: không nguyên âm, lặp 3 ký tự, 5 phụ âm liền hoặc một tiếng quá dài
  const isJunk = (w) => w.split('-').some((part) => {
    const t = normalizeChar(part).replace(/đ/g, 'd').replace(/[0-9]/g, '');
    return t && (!/[aeiouy]/.test(t) || /(.)\1\1/.test(t) || /[^aeiouy]{5,}/.test(t) || t.length > 15);
  });
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const fmt = (n) => Number(n).toLocaleString('vi-VN');
  const uid = () => GB.lbUid;
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* bỏ qua */ } };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const crystalUsed = () => { const s = load(K_DAY, {}); return s.d === today() ? s.n : 0; };

  let code = '', ref = null, room = null, offset = 0, busy = false;
  let seenTurn = '', seenNote = '', armed = '', pending = null;
  const now = () => Date.now() + offset;
  const players = (r) => Object.entries(r.players || {}).sort((a, b) => a[1].joinedAt - b[1].joinedAt);

  function say(msg) { const el = $('wcMsg'); if (el) el.textContent = msg; GB.showToast(msg); }
  function money(delta) { GB.coinBalance += delta; GB.saveEconomy(); GB.updateLobby(); }
  function pay(cost) {
    if (GB.coinBalance < cost) { say(`Chưa đủ Coin: cần ${fmt(cost)} Coin.`); return false; }
    money(-cost); return true;
  }
  function refundTicket() {
    if (!load(K_TICKET, null)) return;
    store(K_TICKET, null); money(TICKET); GB.showToast(`Đã hoàn vé ${fmt(TICKET)} Coin vì ván chưa bắt đầu.`);
  }
  // Mọi thay đổi phòng đều đi qua transaction; fn trả undefined = hủy.
  async function tx(target, fn) {
    try {
      const res = await target.transaction((r) => (r === null ? r : fn(r)), undefined, false);
      return res.committed && res.snapshot.exists();
    } catch (e) { console.warn('[wordchain]', e); say('Lỗi kết nối Firebase.'); return false; }
  }

  /* ---------- Logic lượt (chạy bên trong transaction) ---------- */
  function setTurn(r, id) {
    r.turn = id; r.turnNo = (r.turnNo || 0) + 1; r.wrong = 0;
    r.sec = TURN_SEC;
    r.deadline = now() + r.sec * 1000;
  }
  function nextAlive(r, from) {
    const o = r.order, i = o.indexOf(from);
    for (let k = 1; k <= o.length; k++) { const id = o[(i + k) % o.length]; if (r.players[id]?.alive) return id; }
    return null;
  }
  const note = (r, text, bribe) => { r.note = { id: `${now()}-${Math.random()}`, text, bribe: !!bribe }; };
  function eliminate(r, id, why) {
    const p = r.players[id];
    if (!p || !p.alive) return;
    const alive = r.order.filter((x) => r.players[x]?.alive);
    p.alive = false; p.rank = alive.length;
    note(r, `💥 ${p.name} bị loại (${why}).`);
    const left = alive.filter((x) => x !== id);
    if (left.length <= 1) {
      if (left[0]) r.players[left[0]].rank = 1;
      r.status = 'ended'; r.turn = null;
    } else if (r.turn === id) setTurn(r, nextAlive(r, id));
  }
  function accept(r, word) {
    r.used = (r.used || []).concat({ w: word, by: r.players[r.turn].name });
    r.letter = lastChar(word);
    setTurn(r, nextAlive(r, r.turn));
  }
  const isUsed = (r, w) => (r.used || []).some((u) => u.w === w);
  // Chỉ hợp lệ khi vẫn đúng lượt, đúng ván và còn giờ
  const myTurn = (r, turnNo) => r.status === 'playing' && r.turn === uid() && r.turnNo === turnNo && now() < r.deadline;

  /* ---------- Hành động ---------- */
  async function submit(raw) {
    const r = room, word = norm(raw);
    if (!r || !word || !myTurn(r, r.turnNo)) return;
    const turnNo = r.turnNo;
    let err = '';
    if (/\s/.test(word)) err = 'Sai định dạng: từ ghép phải nối bằng "-", không dùng dấu cách.';
    else if (!/^[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*$/u.test(word) || !letters(word).length) err = 'Sai định dạng: chỉ dùng chữ, số và "-".';
    else if (firstChar(word) !== r.letter) err = `Từ phải bắt đầu bằng chữ "${r.letter.toUpperCase()}".`;
    else if (isUsed(r, word)) err = 'Từ này đã dùng trong ván.';
    else if (!DICT.has(word) && isJunk(word)) err = 'Từ gõ bừa, không được chấp nhận.';
    if (err) {
      pending = null; $('wcBribe').hidden = true;
      say(`${err} (sai ${(r.wrong || 0) + 1}/${MAX_WRONG})`);
      GB.playTone(180, 0.15, 'sawtooth', 0.03);
      const input = $('wcInput'); input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake');
      await tx(ref, (x) => {
        if (!myTurn(x, turnNo)) return;
        x.wrong = (x.wrong || 0) + 1;
        if (x.wrong >= MAX_WRONG) eliminate(x, uid(), 'sai quá 3 lần');
        return x;
      });
      return;
    }
    if (!DICT.has(word)) {
      pending = { word, turnNo };
      $('wcBribe').hidden = false;
      say(`"${word}" không có trong từ điển. Gõ từ khác hoặc mua chuộc.`);
      return;
    }
    const ok = await tx(ref, (x) => { if (!myTurn(x, turnNo) || isUsed(x, word)) return; accept(x, word); return x; });
    if (ok) { $('wcInput').value = ''; GB.playUiSound('select'); }
  }

  async function spend(cost, apply) {
    if (busy || !pay(cost)) return;
    busy = true;
    const ok = await tx(ref, apply);
    if (!ok) { money(cost); say('Không kịp lượt, đã hoàn Coin.'); }
    busy = false;
  }
  function bribe() {
    if (!pending || !room || !myTurn(room, pending.turnNo)) return;
    const { word, turnNo } = pending;
    spend(BRIBE, (x) => {
      if (!myTurn(x, turnNo) || isUsed(x, word)) return;
      note(x, `💼 ${x.players[uid()].name} đã đút lót trọng tài 7.500 Coin để hợp thức hóa từ ${word.toUpperCase()}!`, true);
      accept(x, word); return x;
    });
  }
  function rescue() {
    if (!room || !myTurn(room, room.turnNo) || room.players[uid()].saved) return;
    const turnNo = room.turnNo;
    spend(RESCUE, (x) => {
      if (!myTurn(x, turnNo) || x.players[uid()].saved) return;
      const free = [...DICT].filter((w) => !isUsed(x, w));
      const fit = free.filter((w) => firstChar(w) === x.letter);
      const list = fit.length ? fit : free; // hết từ hợp chữ thì đổi chữ mới
      const w = list[Math.floor(Math.random() * list.length)];
      x.players[uid()].saved = true;
      note(x, `🆘 ${x.players[uid()].name} dùng Cứu Nguy: ${w}`);
      accept(x, w); return x;
    });
  }

  const newPlayer = () => ({
    name: GB.lbPlayerName(), char: GB.selectedCharacter || 'duy',
    joinedAt: now(), ready: false, online: true
  });

  async function create() {
    for (let i = 0; i < 8; i++) {
      const c = String(1000 + Math.floor(Math.random() * 9000));
      const target = GB.lbDb.ref(`${ROOT}/${c}`);
      const res = await target.transaction((r) => {
        if (r && now() - (r.createdAt || 0) < 3600000) return;
        return { host: uid(), status: 'waiting', createdAt: now(), gameId: `${c}-${now()}`, players: { [uid()]: newPlayer() } };
      }, undefined, false);
      if (res.committed) return attach(c);
    }
    say('Không tạo được phòng, hãy thử lại.');
  }
  async function join(c) {
    if (!/^\d{4}$/.test(c)) { say('Mã phòng gồm 4 chữ số.'); return false; }
    const ok = await tx(GB.lbDb.ref(`${ROOT}/${c}`), (r) => {
      r.players = r.players || {};
      if (r.status !== 'waiting' || (!r.players[uid()] && Object.keys(r.players).length >= 4)) return;
      r.players[uid()] = r.players[uid()] || newPlayer();
      return r;
    });
    if (ok) attach(c); else say('Phòng không tồn tại, đã đầy hoặc đang chơi.');
    return ok;
  }
  async function quick() {
    const snap = await GB.lbDb.ref(ROOT).orderByChild('status').equalTo('waiting').limitToLast(20).once('value');
    for (const [c, r] of Object.entries(snap.val() || {})) {
      const n = Object.keys(r.players || {}).length;
      if (n > 0 && n < 4 && now() - r.createdAt < 900000 && await join(c)) return;
    }
    await create();
  }

  function attach(c) {
    code = c; ref = GB.lbDb.ref(`${ROOT}/${c}`);
    seenTurn = seenNote = armed = '';
    ref.on('value', onRoom, () => say('Firebase từ chối đọc phòng (kiểm tra Rules).'));
  }
  function detach() {
    if (ref) { ref.off('value', onRoom); ref.child(`players/${uid()}`).onDisconnect().cancel(); }
    ref = room = pending = null; code = '';
    view();
  }
  async function leave() {
    if (!ref) { $('wcRoot').hidden = true; return; }
    if (room?.status === 'playing' && room.players[uid()]?.alive && !window.confirm('Rời trận sẽ bị xử thua và mất vé. Rời?')) return;
    const target = ref;
    let started = false;
    target.off('value', onRoom);
    await target.child(`players/${uid()}`).onDisconnect().cancel();
    await tx(target, (r) => {
      started = r.status !== 'waiting';
      if (r.status === 'playing') { eliminate(r, uid(), 'rời trận'); r.players[uid()].online = false; }
      else delete r.players?.[uid()];
      const rest = players(r).filter(([id, p]) => id !== uid() && p.online);
      if (!rest.length) return null;
      if (r.host === uid()) r.host = rest[0][0];
      return r;
    });
    if (started) store(K_TICKET, null); else refundTicket();
    detach();
  }

  async function ready() {
    if (busy || room?.players[uid()]?.ready || !pay(TICKET)) return;
    busy = true;
    store(K_TICKET, { code, gid: room.gameId });
    const ok = await tx(ref, (r) => {
      if (r.status !== 'waiting' || !r.players?.[uid()]) return;
      r.players[uid()].ready = true; return r;
    });
    if (!ok) refundTicket();
    busy = false;
  }
  const start = () => tx(ref, (r) => {
    const list = players(r);
    if (r.status !== 'waiting' || list.length < 2 || !list.every(([, p]) => p.ready)) return;
    r.order = list.map(([id]) => id);
    list.forEach(([, p]) => { p.alive = true; p.saved = false; p.rank = 0; });
    r.status = 'playing'; r.used = null; r.turnNo = 0;
    r.letter = 'abcdhmnst'[Math.floor(Math.random() * 9)];
    setTurn(r, r.order[Math.floor(Math.random() * r.order.length)]);
    return r;
  });
  const again = () => tx(ref, (r) => {
    if (r.status !== 'ended') return;
    for (const [id, p] of players(r)) {
      if (!p.online) delete r.players[id];
      else Object.assign(p, { ready: false, rank: 0, alive: false });
    }
    Object.assign(r, { status: 'waiting', gameId: `${code}-${now()}`, createdAt: now(), used: null, order: null, note: null, turn: null });
    return r;
  });

  function reward(r) {
    const rank = r.players[uid()]?.rank;
    if (!rank || load(K_PAID, '') === r.gameId) return;
    store(K_PAID, r.gameId);
    const used = crystalUsed();
    let crystal = 0, coin = 0;
    if (used < CRYSTAL_LIMIT) crystal = [0, 15, 5, 5, 0][rank];
    else coin = [0, 10000, 7500, 0, 0][rank];
    if (crystal) store(K_DAY, { d: today(), n: used + 1 });
    if (crystal || coin) { GB.addReward(crystal, coin); GB.playUiSound('claim'); }
    say(`Bạn đạt Top ${rank}${crystal ? `: +${crystal} Crystal` : coin ? `: +${fmt(coin)} Coin` : ', không có thưởng'}.`);
  }

  function onRoom(snap) {
    const r = snap.val();
    const me = r?.players?.[uid()];
    if (!r || !r.status || !me) { refundTicket(); detach(); say('Bạn đã rời phòng hoặc phòng đã đóng.'); return; }
    room = r;
    const mine = ref.child(`players/${uid()}`);
    // Chờ: mất mạng thì xóa khỏi phòng. Đang chơi: chỉ đánh dấu offline.
    const mode = r.status === 'waiting' ? 'wait' : 'play';
    if (armed !== mode || me.online === false) {
      armed = mode;
      mine.onDisconnect().cancel();
      if (mode === 'wait') mine.onDisconnect().remove();
      else mine.child('online').onDisconnect().set(false);
      if (me.online === false) mine.child('online').set(true);
    }
    if (r.status !== 'waiting' && me.ready) store(K_TICKET, null);
    if (r.note && r.note.id !== seenNote) {
      seenNote = r.note.id; say(r.note.text);
      if (r.note.bribe) [660, 880, 1320].forEach((f, i) => setTimeout(() => GB.playTone(f, 0.12, 'square', 0.03), i * 90));
    }
    // Chủ phòng thoát: người online vào sớm nhất nhận quyền
    const heir = players(r).find(([, p]) => p.online !== false);
    if (!r.players[r.host]?.online && heir?.[0] === uid()) tx(ref, (x) => {
      if (x.players?.[x.host]?.online) return;
      x.host = uid(); return x;
    });
    reward(r);
    view();
  }

  // Chống treo: người đến lượt đẩy ngay, chủ phòng sau 1s, người khác sau 3s.
  function tick() {
    const r = room;
    if (!r || r.status !== 'playing') return;
    const left = r.deadline - now();
    $('wcRing').style.setProperty('--p', `${Math.max(0, Math.min(100, left / (r.sec * 1000) * 100))}%`);
    $('wcRing').classList.toggle('low', left < 8000);
    $('wcSec').textContent = `${Math.max(0, Math.ceil(left / 1000))}s`;
    const wait = r.turn === uid() ? 0 : r.host === uid() ? 1000 : 3000;
    if (left <= -wait && !busy) {
      busy = true;
      const turnNo = r.turnNo;
      tx(ref, (x) => {
        if (x.status !== 'playing' || x.turnNo !== turnNo || now() < x.deadline) return;
        if (!x.players[x.host]?.online) x.host = x.order.find((id) => x.players[id]?.online) || x.host;
        eliminate(x, x.turn, 'hết giờ'); return x;
      }).finally(() => { busy = false; });
    }
  }

  /* ---------- Giao diện ---------- */
  function view() {
    const r = room;
    $('wcHome').hidden = !!r;
    $('wcRoom').hidden = !r;
    $('wcQuota').textContent = `${Math.max(0, CRYSTAL_LIMIT - crystalUsed())}/5 lượt Crystal hôm nay`;
    $('wcCoin').textContent = `🪙 ${fmt(GB.coinBalance)}`;
    if (!r) return;
    const me = r.players[uid()], list = players(r), playing = r.status === 'playing';
    const mine = playing && r.turn === uid();
    $('wcCode').textContent = `Phòng ${code}`;
    $('wcPlayers').innerHTML = list.map(([id, p]) => {
      const src = GB.characters[p.char]?.src;
      const state = r.status === 'waiting' ? (p.ready ? 'Sẵn sàng' : 'Đang chờ') : p.rank ? `Top ${p.rank}` : p.online ? 'Còn sống' : 'Mất mạng';
      return `<li class="${r.turn === id ? 'turn' : ''}${p.rank > 1 ? ' out' : ''}">${src ? `<img src="${esc(src)}" alt="">` : ''}<b>${esc(p.name)}${id === r.host ? ' 👑' : ''}</b><small>${state}</small></li>`;
    }).join('') + (r.status === 'waiting' ? '<li class="empty">Chờ người</li>'.repeat(4 - list.length) : '');
    const last = (r.used || []).slice(-1)[0];
    $('wcLast').innerHTML = last ? `Từ trước: <b>${esc(last.w.slice(0, -1))}<mark>${esc(last.w.slice(-1))}</mark></b>` : '';
    $('wcRing').style.setProperty('--p', playing ? $('wcRing').style.getPropertyValue('--p') : '100%');
    if (!playing) $('wcRing').classList.remove('low');
    $('wcSec').hidden = !playing;
    $('wcStage').hidden = r.status === 'waiting';
    $('wcLetter').textContent = r.status === 'ended' ? '🏆' : (r.letter || '').toUpperCase();
    $('wcWho').textContent = playing ? (mine ? 'Đến lượt bạn!' : `Lượt của ${r.players[r.turn]?.name}`) : r.status === 'ended' ? `${list.find(([, p]) => p.rank === 1)?.[1].name || ''} thắng!` : '';
    $('wcForm').hidden = !mine;
    $('wcRescue').disabled = !!me.saved;
    $('wcRescue').textContent = me.saved ? '🆘 Đã dùng Cứu Nguy' : '🆘 Cứu Nguy (5.000)';
    $('wcReady').hidden = r.status !== 'waiting';
    $('wcReady').disabled = !!me.ready;
    $('wcReady').textContent = me.ready ? 'Đã sẵn sàng' : 'Sẵn sàng (5.000 Coin)';
    $('wcStart').hidden = r.status !== 'waiting' || r.host !== uid();
    $('wcStart').disabled = list.length < 2 || !list.every(([, p]) => p.ready);
    $('wcAgain').hidden = r.status !== 'ended';
    $('wcHistory').innerHTML = (r.used || []).slice().reverse().map((u) => `<li><b>${esc(u.w)}</b> <small>${esc(u.by)}</small></li>`).join('');
    const key = `${r.gameId}:${r.turnNo}`;
    if (key !== seenTurn) {
      seenTurn = key; pending = null;
      const tile = $('wcLetter'); tile.classList.remove('flip'); void tile.offsetWidth; tile.classList.add('flip'); $('wcBribe').hidden = true; $('wcInput').value = '';
      if (mine) { GB.playTone(740, 0.1, 'triangle', 0.035); setTimeout(() => $('wcInput').focus(), 30); }
    }
  }

  const style = document.createElement('style');
  style.textContent = `
  #wcRoot{position:fixed;inset:0 0 auto;height:var(--app-h,100%);z-index:900;overflow:auto;color:var(--ink,#f4f9ea);font:15px/1.4 var(--font-ui,system-ui,sans-serif);background:radial-gradient(circle at 50% 0,#2d794b 0,transparent 55%),repeating-linear-gradient(45deg,#ffffff05 0 2px,transparent 2px 22px),#08170f;touch-action:pan-y}
  #wcRoot [hidden]{display:none!important}
  .wc-box{max-width:520px;margin:auto;padding:max(10px,env(safe-area-inset-top)) 14px 28px;text-align:center}
  .wc-box header{display:flex;justify-content:space-between;align-items:center;gap:8px}
  .wc-chip{background:#0006;border:1px solid #d8f58b55;border-radius:99px;padding:6px 11px;font-size:12px;font-weight:700}
  .wc-box button,.wc-card button{font:700 15px var(--font-ui,sans-serif);border:0;border-radius:14px;padding:12px 16px;background:linear-gradient(#d8f58b,#a8dc4f);color:#08170f;box-shadow:0 4px 0 #4c7a22;cursor:pointer}
  .wc-box button:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 #4c7a22}
  .wc-box button:disabled{opacity:.4;cursor:default}
  .wc-box .alt{background:#1a4229;color:#f4f9ea;box-shadow:0 4px 0 #05100a}
  .wc-box .gold{background:linear-gradient(#ffe58a,#ffd34d);box-shadow:0 4px 0 #b8860b}
  .wc-box input{min-width:0;flex:1;font:700 18px var(--font-ui,sans-serif);padding:12px;border-radius:14px;border:2px solid #a8dc4f;background:#f4f9ea;color:#08170f;text-align:center;-webkit-user-select:text;user-select:text}
  .wc-row{display:flex;gap:8px;margin:10px 0}.wc-row>button{flex:1}.wc-row input+button{flex:0 0 auto}
  .wc-tiles{display:flex;justify-content:center;gap:7px;margin:14px 0}
  .wc-tiles i{width:46px;height:52px;display:grid;place-items:center;font:700 28px var(--font-title,sans-serif);background:#ffd34d;color:#17462a;border-radius:10px;box-shadow:0 6px 0 #b8860b;transform:rotate(-6deg)}
  .wc-tiles i:nth-child(even){transform:rotate(6deg);background:#d8f58b;box-shadow:0 6px 0 #4c7a22}
  .wc-box h2{font:700 30px var(--font-title,sans-serif);margin:4px 0}
  .wc-info{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
  .wc-info div{background:#0005;border-radius:14px;padding:10px 4px;font-size:12px}.wc-info b{display:block;font-size:18px;color:#ffd34d}
  #wcMsg{min-height:42px;margin:8px 0;color:#ffd34d;font-weight:600}
  .wc-box ul{list-style:none;padding:0;margin:0}
  #wcPlayers{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
  #wcPlayers li{min-width:0;background:#0f2819;border:2px solid #ffffff14;border-radius:14px;padding:8px 3px;display:flex;flex-direction:column;align-items:center;font-size:12px;overflow-wrap:anywhere}
  #wcPlayers li.turn{border-color:#ffd34d;background:#2a4a22;box-shadow:0 0 18px #ffd34d66}
  #wcPlayers li.out{opacity:.4;filter:grayscale(1)}#wcPlayers li.empty{border-style:dashed;opacity:.5;justify-content:center;min-height:92px}
  #wcPlayers img{width:46px;height:46px;object-fit:contain;border-radius:50%;background:#ffffff14}
  #wcRing{--p:100%;--c:#a8dc4f;width:166px;height:166px;margin:16px auto 8px;border-radius:50%;display:grid;place-items:center;position:relative;background:conic-gradient(var(--c) var(--p),#ffffff17 0)}
  #wcRing::before{content:'';position:absolute;inset:10px;border-radius:50%;background:#0d2218}
  #wcRing.low{--c:#ff6b5e;animation:wcPulse .8s infinite}
  #wcLetter{position:relative;width:98px;height:106px;display:grid;place-items:center;font:700 70px var(--font-title,sans-serif);background:#ffd34d;color:#17462a;border-radius:18px;box-shadow:0 7px 0 #b8860b}
  #wcLetter.flip{animation:wcFlip .4s}
  #wcSec{position:absolute;bottom:-4px;background:#08170f;border-radius:99px;padding:2px 12px;font-weight:700}
  #wcWho{font:700 22px var(--font-title,sans-serif)}
  .wc-box mark{background:none;color:#ffd34d}
  .shake{animation:wcShake .3s}
  #wcHistory{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-height:170px;overflow:auto;margin-top:14px;padding:3px}
  #wcHistory li{background:#1a4229;border-radius:12px;padding:5px 11px;font-weight:700}#wcHistory li:first-child{outline:2px solid #ffd34d}
  #wcHistory small{display:block;font-weight:400;font-size:10px;color:#9db8a2}
  .wc-card{padding:14px;border-radius:16px;background:linear-gradient(135deg,#2d794b,#0f2819);border:2px solid #ffd34d;color:#f4f9ea;text-align:center;display:grid;gap:8px;justify-items:center}
  @keyframes wcFlip{from{transform:rotateX(90deg) scale(.7)}}
  @keyframes wcPulse{50%{transform:scale(1.05)}}
  @keyframes wcShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
  @media(prefers-reduced-motion:reduce){#wcRoot *{animation:none!important}}`;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'wcRoot'; root.hidden = true;
  root.innerHTML = `<div class="wc-box">
    <header><button class="alt" data-a="leave">✕ Thoát</button><span class="wc-chip" id="wcCoin"></span><span class="wc-chip" id="wcQuota"></span></header>
    <p id="wcMsg" aria-live="polite"></p>
    <section id="wcHome">
      <div class="wc-tiles"><i>N</i><i>Ố</i><i>I</i><i>T</i><i>Ừ</i></div>
      <h2>Nối Từ Độc Quyền</h2><div>Việt - Anh, 2–4 người. Từ ghép viết liền bằng "-", ví dụ cà-phê.</div>
      <div class="wc-row"><button class="gold" data-a="quick">⚡ Ghép nhanh</button><button data-a="create">➕ Tạo phòng</button></div>
      <form id="wcJoin" class="wc-row"><input id="wcJoinCode" inputmode="numeric" maxlength="4" placeholder="Mã phòng 4 số"><button class="alt">Vào</button></form>
      <div class="wc-info"><div><b>5.000</b>Coin vé mỗi ván</div><div><b>30s</b>mỗi lượt</div><div><b>15 💎</b>cho Top 1</div></div>
    </section>
    <section id="wcRoom" hidden>
      <h2 id="wcCode"></h2>
      <ul id="wcPlayers"></ul>
      <div id="wcStage"><div id="wcRing"><div id="wcLetter"></div><span id="wcSec"></span></div><div id="wcWho"></div><div id="wcLast"></div></div>
      <form id="wcForm" autocomplete="off">
        <div class="wc-row"><input id="wcInput" maxlength="40" autocapitalize="off" spellcheck="false" placeholder="Nhập từ của bạn"><button>Nối ➤</button></div>
        <div class="wc-row"><button type="button" class="alt" id="wcRescue" data-a="rescue"></button><button type="button" class="gold" id="wcBribe" data-a="bribe" hidden>💼 Mua Chuộc Trọng Tài (7.500 Coin)</button></div>
      </form>
      <div class="wc-row"><button class="gold" id="wcReady" data-a="ready"></button><button id="wcStart" data-a="start">▶ Bắt đầu</button><button id="wcAgain" data-a="again">🔁 Ván mới</button></div>
      <ul id="wcHistory"></ul>
    </section></div>`;
  document.body.appendChild(root);

  const actions = { leave, quick, create, ready, start, again, rescue, bribe };
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a) Promise.resolve(actions[a]()).catch((err) => { console.warn(err); say('Lỗi kết nối Firebase.'); });
  });
  $('wcForm').addEventListener('submit', (e) => { e.preventDefault(); submit($('wcInput').value); });
  $('wcJoin').addEventListener('submit', (e) => { e.preventDefault(); join($('wcJoinCode').value.trim()); });
  // Chặn phím tắt của game (Space/W/R sẽ bắt đầu chạy) khi đang mở Nối Từ.
  window.addEventListener('keydown', (e) => { if (!root.hidden) e.stopPropagation(); }, true);
  setInterval(tick, 200);

  GB.registerMiniGame({
    id: 'wordchain',
    render: () => `<div class="wc-card"><b>🔤 Nối Từ Độc Quyền (Việt - Anh)</b><br><small>${Math.max(0, CRYSTAL_LIMIT - crystalUsed())}/5 lượt Crystal hôm nay</small><br><button type="button" data-wc-open>Vào chơi</button></div>`,
    onClick(e) {
      if (!e.target.closest('[data-wc-open]')) return;
      if (!GB.lbDb) { GB.showToast('Chưa kết nối được Firebase.'); return; }
      GB.closeModal();
      root.hidden = false;
      view();
    }
  });

  if (GB.lbDb) {
    GB.lbDb.ref('.info/serverTimeOffset').on('value', (s) => { offset = s.val() || 0; });
    // Hoàn vé nếu lần trước thoát khi ván chưa bắt đầu
    const t = load(K_TICKET, null);
    if (t) GB.lbDb.ref(`${ROOT}/${t.code}`).once('value').then((s) => {
      const r = s.val();
      if (r && r.gameId === t.gid && r.status !== 'waiting' && r.players?.[uid()]) store(K_TICKET, null);
      else {
        if (r?.status === 'waiting') s.ref.child(`players/${uid()}`).remove();
        refundTicket();
      }
    }).catch(() => {});
  }
})();
