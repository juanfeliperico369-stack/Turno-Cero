/* Turno Cero · src/idiomas/mundo.js — los textos del mundo abierto en las diez lenguas. La frase en español es la clave; lo que falte
   sale en español. Orden de cada renglón: es | en | pt | fr | it | de | ru | zh | ja | ko. Los nombres de lugares no se traducen. */
import { IDIOMAS, elegir } from './indice.js';
const ORDEN = ['es', 'en', 'pt', 'fr', 'it', 'de', 'ru', 'zh', 'ja', 'ko'], TABLA = `
Jugar|Play|Jogar|Jouer|Gioca|Spielen|Играть|开始|プレイ|시작
Volver a las cien noches|Back to the hundred nights|Voltar às cem noites|Retour aux cent nuits|Torna alle cento notti|Zurück zu den hundert Nächten|Назад к ста ночам|返回一百夜|百の夜へ戻る|백 개의 밤으로
Medellín, la hora de los piques.|Medellín, the racing hour.|Medellín, a hora dos rachas.|Medellín, l'heure des courses.|Medellín, l'ora delle corse.|Medellín, die Stunde der Rennen.|Медельин, час гонок.|麦德林，飙车时刻。|メデジン、レースの時間。|메데인, 레이스의 시간.
Cuando acaba el turno de la noche, la ciudad queda quieta y la loma es tuya.|When the night shift ends, the city goes quiet and the hill is yours.|Quando acaba o turno da noite, a cidade se aquieta e a ladeira é sua.|Quand le service de nuit s'achève, la ville se tait et la côte est à toi.|Quando finisce il turno di notte, la città tace e la salita è tua.|Wenn die Nachtschicht endet, wird die Stadt still und der Hang gehört dir.|Когда кончается ночная смена, город стихает, и склон твой.|夜班结束，城市安静下来，山坡归你了。|夜勤が明けると街は静まり、坂はきみのもの。|야간 근무가 끝나면 도시는 고요해지고 언덕은 네 것이 된다.
El Poblado y Las Palmas. Sin armas ni drogas; persecuciones con los agentes de tránsito. No se recoge ningún dato personal.|El Poblado and Las Palmas. No weapons or drugs; chases with traffic officers. No personal data is collected.|El Poblado e Las Palmas. Sem armas nem drogas; perseguições com agentes de trânsito. Nenhum dado pessoal é coletado.|El Poblado et Las Palmas. Ni armes ni drogue ; des poursuites avec les agents de la circulation. Aucune donnée personnelle n'est recueillie.|El Poblado e Las Palmas. Niente armi né droga; inseguimenti con gli agenti del traffico. Nessun dato personale viene raccolto.|El Poblado und Las Palmas. Keine Waffen, keine Drogen; Verfolgungen mit der Verkehrspolizei. Es werden keine persönlichen Daten erhoben.|Эль-Побладо и Лас-Пальмас. Без оружия и наркотиков; погони с дорожной службой. Личные данные не собираются.|El Poblado 与 Las Palmas。没有武器和毒品，只有与交警的追逐。不收集任何个人数据。|エル・ポブラドとラス・パルマス。武器も薬物もなし。交通係との追いかけっこあり。個人情報は集めません。|엘 포블라도와 라스 팔마스. 무기도 마약도 없음. 교통 단속반과의 추격전. 개인 정보를 수집하지 않습니다.
Lenguaje: suave|Speech: mild|Linguagem: suave|Langage : doux|Linguaggio: pulito|Sprache: mild|Речь: мягкая|用语：温和|ことば：おだやか|말투: 순하게
Lenguaje: de calle|Speech: street|Linguagem: de rua|Langage : de la rue|Linguaggio: di strada|Sprache: Straße|Речь: уличная|用语：街头|ことば：ストリート|말투: 거리 말
Cargando El Poblado…|Loading El Poblado…|Carregando El Poblado…|Chargement d'El Poblado…|Caricamento di El Poblado…|El Poblado wird geladen…|Загрузка Эль-Побладо…|正在加载 El Poblado…|エル・ポブラドを読み込み中…|엘 포블라도 불러오는 중…
El Poblado no cargó|El Poblado didn't load|El Poblado não carregou|El Poblado n'a pas chargé|El Poblado non si è caricato|El Poblado wurde nicht geladen|Эль-Побладо не загрузился|El Poblado 未能加载|読み込めませんでした|불러오지 못했습니다
No se pudo cargar El Poblado: el cargador se detuvo. Toca Reintentar.|El Poblado couldn't load: the loader stopped. Tap Retry.|Não foi possível carregar El Poblado: o carregador parou. Toque em Tentar de novo.|Impossible de charger El Poblado : le chargeur s'est arrêté. Touche Réessayer.|Impossibile caricare El Poblado: il caricatore si è fermato. Tocca Riprova.|El Poblado konnte nicht geladen werden: Der Lader hat angehalten. Tippe auf Erneut versuchen.|Не удалось загрузить Эль-Побладо: загрузчик остановился. Нажми «Повторить».|无法加载 El Poblado：加载器已停止。请点“重试”。|読み込みが止まりました。「再試行」を押してください。|불러오기가 멈췄습니다. 다시 시도를 누르세요.
No se pudo cargar esta parte de El Poblado. Se vuelve a intentar sola; también puedes tocar Reintentar.|This part of El Poblado couldn't load. It will try again by itself; you can also tap Retry.|Esta parte de El Poblado não carregou. Ela tenta de novo sozinha; você também pode tocar em Tentar de novo.|Cette partie d'El Poblado n'a pas chargé. Elle réessaie seule ; tu peux aussi toucher Réessayer.|Questa parte di El Poblado non si è caricata. Riprova da sola; puoi anche toccare Riprova.|Dieser Teil von El Poblado konnte nicht geladen werden. Es wird von selbst erneut versucht; du kannst auch auf Erneut versuchen tippen.|Эта часть Эль-Побладо не загрузилась. Попытка повторится сама; можно нажать «Повторить».|El Poblado 的这一部分未能加载，会自动重试；也可以点“重试”。|この区画を読み込めませんでした。自動で再試行します。「再試行」でもどうぞ。|이 구역을 불러오지 못했습니다. 자동으로 다시 시도하며, 직접 눌러도 됩니다.
Reintentar|Retry|Tentar de novo|Réessayer|Riprova|Erneut versuchen|Повторить|重试|再試行|다시 시도
Elegir un destino|Choose a destination|Escolher um destino|Choisir une destination|Scegli una destinazione|Ziel wählen|Выбрать цель|选择目的地|目的地を選ぶ|목적지 고르기
Destinos|Destinations|Destinos|Destinations|Destinazioni|Ziele|Цели|目的地|目的地|목적지
Destino del GPS|GPS destination|Destino do GPS|Destination GPS|Destinazione GPS|GPS-Ziel|Цель GPS|导航目的地|GPSの目的地|GPS 목적지
Cerrar los destinos|Close destinations|Fechar os destinos|Fermer les destinations|Chiudi le destinazioni|Ziele schließen|Закрыть цели|关闭目的地|目的地を閉じる|목적지 닫기
Quitar el destino|Clear destination|Remover o destino|Retirer la destination|Togli la destinazione|Ziel entfernen|Убрать цель|清除目的地|目的地を消す|목적지 지우기
Pausa|Pause|Pausa|Pause|Pausa|Pause|Пауза|暂停|ポーズ|일시 정지
Seguir|Resume|Continuar|Reprendre|Riprendi|Weiter|Продолжить|继续|つづける|계속
Opciones|Options|Opções|Options|Opzioni|Optionen|Настройки|选项|オプション|옵션
Cerrar las opciones|Close options|Fechar as opções|Fermer les options|Chiudi le opzioni|Optionen schließen|Закрыть настройки|关闭选项|オプションを閉じる|옵션 닫기
Subir|Get in|Subir|Monter|Sali|Einsteigen|Сесть|上车|乗る|타기
Bajar|Get out|Descer|Descendre|Scendi|Aussteigen|Выйти|下车|降りる|내리기
Subirse al vehículo|Get in the vehicle|Entrar no veículo|Monter dans le véhicule|Sali sul veicolo|Ins Fahrzeug steigen|Сесть в машину|上车|乗り物に乗る|차량에 타기
Bajarse del vehículo|Get out of the vehicle|Sair do veículo|Descendre du véhicule|Scendi dal veicolo|Aus dem Fahrzeug steigen|Выйти из машины|下车|乗り物から降りる|차량에서 내리기
Correr|Run|Correr|Courir|Corri|Rennen|Бег|奔跑|走る|달리기
Correr (sostén)|Run (hold)|Correr (segure)|Courir (maintiens)|Corri (tieni premuto)|Rennen (halten)|Бег (держи)|奔跑（按住）|走る（長押し）|달리기(길게)
Freno|Brake|Freio|Frein|Freno|Bremse|Тормоз|刹车|ブレーキ|브레이크
Frenar|Brake|Frear|Freiner|Frena|Bremsen|Тормозить|刹车|ブレーキ|브레이크
Centrar la cámara|Center the camera|Centralizar a câmera|Centrer la caméra|Centra la visuale|Kamera zentrieren|Камера по центру|镜头居中|カメラを戻す|카메라 가운데로
Guardar|Save|Salvar|Enregistrer|Salva|Speichern|Сохранить|保存|セーブ|저장
Guardado ✓|Saved ✓|Salvo ✓|Enregistré ✓|Salvato ✓|Gespeichert ✓|Сохранено ✓|已保存 ✓|セーブ済み ✓|저장됨 ✓
Guardado (solo esta vez)|Saved (this time only)|Salvo (só desta vez)|Enregistré (cette fois seulement)|Salvato (solo stavolta)|Gespeichert (nur diesmal)|Сохранено (только сейчас)|已保存（仅本次）|セーブ（今回だけ）|저장됨(이번만)
No se pudo guardar|Couldn't save|Não foi possível salvar|Échec de l'enregistrement|Salvataggio non riuscito|Nicht gespeichert|Не удалось сохранить|无法保存|セーブできません|저장 실패
Sonido: activo|Sound: on|Som: ligado|Son : activé|Audio: attivo|Ton: an|Звук: вкл.|声音：开|音：オン|소리: 켬
Sonido: apagado|Sound: off|Som: desligado|Son : coupé|Audio: spento|Ton: aus|Звук: выкл.|声音：关|音：オフ|소리: 끔
Palanca: flotante|Stick: floating|Alavanca: flutuante|Manche : flottant|Leva: mobile|Stick: beweglich|Стик: плавающий|摇杆：浮动|スティック：自由|스틱: 이동식
Palanca: fija|Stick: fixed|Alavanca: fixa|Manche : fixe|Leva: fissa|Stick: fest|Стик: на месте|摇杆：固定|スティック：固定|스틱: 고정
Mano: izquierda|Hand: left|Mão: esquerda|Main : gauche|Mano: sinistra|Hand: links|Рука: левая|左手|左手|왼손
Mano: derecha|Hand: right|Mão: direita|Main : droite|Mano: destra|Hand: rechts|Рука: правая|右手|右手|오른손
Palanca −|Stick −|Alavanca −|Manche −|Leva −|Stick −|Стик −|摇杆 −|スティック −|스틱 −
Palanca +|Stick +|Alavanca +|Manche +|Leva +|Stick +|Стик +|摇杆 +|スティック +|스틱 +
Vehículo: directo|Driving: direct|Direção: direta|Conduite : directe|Guida: diretta|Steuerung: direkt|Руль: прямой|驾驶：直接|運転：ダイレクト|운전: 직접
Vehículo: manubrio|Driving: wheel|Direção: volante|Conduite : volant|Guida: volante|Steuerung: Lenker|Руль: как в машине|驾驶：方向盘|運転：ハンドル|운전: 핸들
Vehículo: avanza solo|Driving: auto gas|Direção: acelera só|Conduite : gaz auto|Guida: gas auto|Steuerung: Autogas|Руль: автогаз|驾驶：自动油门|運転：自動アクセル|운전: 자동 가속
Avanza solo: toca la mitad izquierda o la derecha para girar, y las dos para frenar.|Auto gas: tap the left or right half to steer, and both to brake.|Acelera só: toque a metade esquerda ou direita para virar, e as duas para frear.|Gaz auto : touche la moitié gauche ou droite pour tourner, les deux pour freiner.|Gas automatico: tocca la metà sinistra o destra per girare, entrambe per frenare.|Autogas: Tippe links oder rechts zum Lenken und auf beide Seiten zum Bremsen.|Автогаз: касайся левой или правой половины, чтобы повернуть, обеих — чтобы тормозить.|自动油门：点左半边或右半边转向，两边同时按刹车。|自動アクセル：左右どちらかで曲がり、両方で止まる。|자동 가속: 왼쪽이나 오른쪽을 눌러 돌고, 양쪽을 눌러 멈춥니다.
Cámara sigue|Camera follows|Câmera segue|Caméra suiveuse|La visuale segue|Kamera folgt|Камера следует|镜头跟随|カメラ追従|카메라 따라가기
Menos movimiento|Less motion|Menos movimento|Moins de mouvement|Meno movimento|Weniger Bewegung|Меньше движения|减少动态|動きを減らす|움직임 줄이기
Calidad: automática|Graphics: automatic|Gráficos: automático|Graphismes : auto|Grafica: automatica|Grafik: automatisch|Графика: авто|画质：自动|画質：自動|화질: 자동
Calidad: alta|Graphics: high|Gráficos: alto|Graphismes : élevé|Grafica: alta|Grafik: hoch|Графика: высокая|画质：高|画質：高|화질: 높음
Calidad: media|Graphics: medium|Gráficos: médio|Graphismes : moyen|Grafica: media|Grafik: mittel|Графика: средняя|画质：中|画質：中|화질: 보통
Calidad: baja|Graphics: low|Gráficos: baixo|Graphismes : faible|Grafica: bassa|Grafik: niedrig|Графика: низкая|画质：低|画質：低|화질: 낮음
Volver al Parque El Poblado|Back to Parque El Poblado|Voltar ao Parque El Poblado|Retour au Parque El Poblado|Torna al Parque El Poblado|Zurück zum Parque El Poblado|Назад в Parque El Poblado|回到 Parque El Poblado|Parque El Poblado へ戻る|Parque El Poblado로 돌아가기
En horizontal se agarra con las dos manos: ¿palanca fija en su esquina?|Held sideways you use both hands: keep the stick fixed in its corner?|Na horizontal se segura com as duas mãos: alavanca fixa no canto?|À l'horizontale on tient à deux mains : manche fixe dans son coin ?|In orizzontale si tiene con due mani: leva fissa nell'angolo?|Im Querformat hältst du es mit beiden Händen: Stick fest in der Ecke?|Горизонтально держат двумя руками: закрепить стик в углу?|横屏需要双手握持：把摇杆固定在角落吗？|横持ちは両手で：スティックを隅に固定しますか？|가로로는 두 손으로 잡습니다. 스틱을 구석에 고정할까요?
En vertical se juega con un pulgar: ¿palanca flotante, donde pongas el dedo?|Upright you play with one thumb: a floating stick, wherever you touch?|Na vertical se joga com um polegar: alavanca flutuante, onde você tocar?|À la verticale on joue d'un pouce : manche flottant, là où tu poses le doigt ?|In verticale si gioca con un pollice: leva mobile, dove metti il dito?|Im Hochformat spielst du mit einem Daumen: Stick dort, wo du tippst?|Вертикально играют одним пальцем: плавающий стик там, где коснёшься?|竖屏用一个拇指玩：摇杆随手指出现吗？|縦持ちは親指ひとつで：触れた所にスティックを出しますか？|세로로는 엄지 하나로 합니다. 누른 자리에 스틱을 띄울까요?
Usar|Use it|Usar|Utiliser|Usa|Verwenden|Включить|使用|使う|사용
Así está bien|It's fine as it is|Está bom assim|C'est bien ainsi|Va bene così|So passt es|И так хорошо|保持现状|このままでいい|이대로 좋아요
Datos: © colaboradores de OpenStreetMap (ODbL) vía Overture Maps Foundation; Catastro de Medellín (datos abiertos); relieve SRTM (NASA). El mundo, de Run City.|Data: © OpenStreetMap contributors (ODbL) via Overture Maps Foundation; Catastro de Medellín (open data); SRTM relief (NASA). World from Run City.|Dados: © colaboradores do OpenStreetMap (ODbL) via Overture Maps Foundation; Catastro de Medellín (dados abertos); relevo SRTM (NASA). Mundo de Run City.|Données : © contributeurs d'OpenStreetMap (ODbL) via Overture Maps Foundation ; Catastro de Medellín (données ouvertes) ; relief SRTM (NASA). Monde de Run City.|Dati: © collaboratori di OpenStreetMap (ODbL) tramite Overture Maps Foundation; Catastro de Medellín (dati aperti); rilievo SRTM (NASA). Mondo di Run City.|Daten: © OpenStreetMap-Mitwirkende (ODbL) über Overture Maps Foundation; Catastro de Medellín (offene Daten); SRTM-Relief (NASA). Welt aus Run City.|Данные: © участники OpenStreetMap (ODbL) через Overture Maps Foundation; Catastro de Medellín (открытые данные); рельеф SRTM (NASA). Мир из Run City.|数据：© OpenStreetMap 贡献者 (ODbL)，经 Overture Maps Foundation；Catastro de Medellín（开放数据）；SRTM 地形 (NASA)。世界来自 Run City。|データ：© OpenStreetMap contributors (ODbL)、Overture Maps Foundation、Catastro de Medellín（オープンデータ）、SRTM 地形 (NASA)。ワールドは Run City より。|데이터: © OpenStreetMap 기여자(ODbL), Overture Maps Foundation, Catastro de Medellín(공개 데이터), SRTM 지형(NASA). 월드는 Run City에서.
El Poblado en 3D|El Poblado in 3D|El Poblado em 3D|El Poblado en 3D|El Poblado in 3D|El Poblado in 3D|Эль-Побладо в 3D|3D El Poblado|3Dのエル・ポブラド|3D 엘 포블라도
¡Uy, qué golpe! Ojo con las paredes.|Ouch, what a hit! Mind the walls.|Ui, que batida! Cuidado com as paredes.|Aïe, quel choc ! Attention aux murs.|Ahi, che botta! Occhio ai muri.|Autsch, was für ein Schlag! Achte auf die Mauern.|Ой, вот это удар! Осторожно, стены.|哎呀，撞得不轻！小心墙。|うわ、痛い！ 壁に気をつけて。|아이고, 세게 박았다! 벽 조심.
Frena primero para bajarte.|Brake first, then get out.|Freie primeiro para descer.|Freine d'abord pour descendre.|Prima frena, poi scendi.|Erst bremsen, dann aussteigen.|Сначала затормози, потом выходи.|先刹车再下车。|止まってから降りよう。|먼저 멈춘 뒤에 내리세요.
No hay espacio para bajarte aquí.|There's no room to get out here.|Não há espaço para descer aqui.|Pas de place pour descendre ici.|Qui non c'è spazio per scendere.|Hier ist kein Platz zum Aussteigen.|Здесь не выйти: нет места.|这里没地方下车。|ここでは降りられません。|여기는 내릴 자리가 없습니다.
Todo listo para arrancar.|All set to go.|Tudo pronto para sair.|Tout est prêt pour partir.|Tutto pronto per partire.|Alles bereit zum Losfahren.|Всё готово, поехали.|准备出发。|出発準備よし。|출발 준비 완료.
Llegaste a {destino}.|You've reached {destino}.|Você chegou a {destino}.|Tu es à destination : {destino}.|Arrivo: {destino}.|Ziel erreicht: {destino}.|Ты на месте: {destino}.|已到达 {destino}。|{destino} に到着。|{destino}에 도착했습니다.
{lugar}: aquí se camina despacio.|{lugar}: walk slowly here.|{lugar}: aqui se caminha devagar.|{lugar} : ici on marche doucement.|{lugar}: qui si cammina piano.|{lugar}: Hier geht man langsam.|{lugar}: здесь ходят не спеша.|{lugar}：请慢步行走。|{lugar}：ここはゆっくり歩こう。|{lugar}: 이곳에서는 천천히 걷습니다.
{lugar}: aquí se entra a pie.|{lugar}: enter on foot.|{lugar}: aqui se entra a pé.|{lugar} : on entre à pied.|{lugar}: qui si entra a piedi.|{lugar}: Zutritt nur zu Fuß.|{lugar}: сюда только пешком.|{lugar}：请步行进入。|{lugar}：ここは歩いて入ろう。|{lugar}: 걸어서 들어갑니다.
Hasta aquí llega el mapa por ahora.|The map ends here for now.|O mapa vai até aqui por enquanto.|La carte s'arrête ici pour l'instant.|Per ora la mappa finisce qui.|Hier endet die Karte vorerst.|Пока карта кончается здесь.|地图暂时到此为止。|今のところ地図はここまで。|지도는 지금은 여기까지입니다.
{puente}: el paso a {orilla} está cerrado. Da la vuelta.|{puente}: the way to {orilla} is closed. Turn around.|{puente}: a passagem para {orilla} está fechada. Dê a volta.|{puente} : le passage vers {orilla} est fermé. Fais demi-tour.|{puente}: il passaggio per {orilla} è chiuso. Torna indietro.|{puente}: Der Weg nach {orilla} ist gesperrt. Dreh um.|{puente}: проезд ({orilla}) закрыт. Разворачивайся.|{puente}：通往 {orilla} 的路已封闭，请掉头。|{puente}：{orilla} 方面は通行止め。引き返そう。|{puente}: {orilla} 방향은 막혔습니다. 돌아가세요.
¡Los agentes de tránsito te siguen!|The traffic officers are after you!|Os agentes de trânsito estão atrás de você!|Les agents de la circulation te suivent !|Gli agenti del traffico ti seguono!|Die Verkehrspolizei ist hinter dir her!|За тобой дорожная служба!|交警在追你！|交通係が追ってくる！|교통 단속반이 쫓아온다!
Que ningún agente te vea por un rato|Stay out of their sight for a while|Fique fora da vista deles por um tempo|Reste hors de leur vue un moment|Resta fuori dalla loro vista per un po'|Bleib eine Weile außer Sicht|Скройся из виду ненадолго|躲开他们的视线一会儿|しばらく見つからないように|잠시 눈에 띄지 마세요
Te pararon: la multa se paga en el taller.|You got pulled over: the fine is paid in the workshop.|Pararam você: a multa se paga na oficina.|On t'a arrêté : l'amende se paie à l'atelier.|Ti hanno fermato: la multa si paga in officina.|Angehalten: Das Bußgeld zahlst du in der Werkstatt.|Остановили: штраф отработаешь в мастерской.|你被拦下了：罚款在车行里还。|止められた。罰金は整備工場で返そう。|붙잡혔다. 벌금은 정비소에서 갚는다.
¡Los perdiste! +{puntos}|You lost them! +{puntos}|Você despistou! +{puntos}|Tu les as semés ! +{puntos}|Li hai seminati! +{puntos}|Abgehängt! +{puntos}|Ушёл! +{puntos}|甩掉了！+{puntos}|振り切った！ +{puntos}|따돌렸다! +{puntos}
Persecución|Chase|Perseguição|Poursuite|Inseguimento|Verfolgung|Погоня|追逐|追跡|추격
Empezar la persecución: los agentes de tránsito te siguen|Start the chase: traffic officers follow you|Começar a perseguição: os agentes de trânsito seguem você|Lancer la poursuite : les agents te suivent|Inizia l'inseguimento: gli agenti ti seguono|Verfolgung starten: Die Verkehrspolizei folgt dir|Начать погоню с дорожной службой|开始追逐：交警会追你|追跡を始める：交通係が追ってくる|추격 시작: 교통 단속반이 쫓아옵니다
Perdiéndolos… {s} s|Losing them… {s} s|Despistando… {s} s|Tu les sèmes… {s} s|Li stai seminando… {s} s|Fast abgehängt… {s} s|Отрыв… {s} с|正在甩开… {s} 秒|振り切り中… {s} 秒|따돌리는 중… {s}초
{p} puntos · récord {r}|{p} points · best {r}|{p} pontos · recorde {r}|{p} points · record {r}|{p} punti · record {r}|{p} Punkte · Rekord {r}|Очки: {p} · рекорд {r}|{p} 分 · 最高 {r}|{p} 点 · 記録 {r}|{p}점 · 최고 {r}
Aguantaste {s} s · récord {r}|You lasted {s} s · best {r}|Você aguentou {s} s · recorde {r}|Tu as tenu {s} s · record {r}|Hai resistito {s} s · record {r}|Du hast {s} s durchgehalten · Rekord {r}|Ты продержался {s} с · рекорд {r}|坚持了 {s} 秒 · 最高 {r}|{s} 秒耐えた · 記録 {r}|{s}초 버팀 · 최고 {r}
a 1 cuadra|1 block away|a 1 quadra|à 1 rue|a 1 isolato|1 Block|1 квартал|还有 1 个街区|あと1ブロック|1블록 앞
a {n} cuadras|{n} blocks away|a {n} quadras|à {n} rues|a {n} isolati|{n} Blocks|кварталов: {n}|还有 {n} 个街区|あと{n}ブロック|{n}블록 앞
A pie|On foot|A pé|À pied|A piedi|Zu Fuß|Пешком|步行|徒歩|걷기
Sedán|Sedan|Sedã|Berline|Berlina|Limousine|Седан|轿车|セダン|세단
Taxi|Taxi|Táxi|Taxi|Taxi|Taxi|Такси|出租车|タクシー|택시
Moto|Motorbike|Moto|Moto|Moto|Motorrad|Мотоцикл|摩托车|バイク|오토바이
Furgón de reparto|Delivery van|Furgão de entregas|Fourgon de livraison|Furgone|Lieferwagen|Фургон|送货车|配達バン|배달 밴
Turno Cero necesita JavaScript.|Turno Cero needs JavaScript.|Turno Cero precisa de JavaScript.|Turno Cero a besoin de JavaScript.|Turno Cero richiede JavaScript.|Turno Cero braucht JavaScript.|Для Turno Cero нужен JavaScript.|Turno Cero 需要 JavaScript。|Turno Cero には JavaScript が必要です。|Turno Cero는 JavaScript가 필요합니다.`;
export const FILAS = TABLA.trim().split('\n').map(l => l.split('|'));
/* la lengua es la misma de la campaña: la que se escogió en Ajustes o, si no, la del aparato */
const mia = () => { try { const k = JSON.parse(localStorage.getItem('turnocero.carrera.v1') || '{}').ajustes?.idioma; if (IDIOMAS[k]) return k; } catch { /* sin partida */ } return elegir(); };
export const LENGUA = mia(), enEspanol = LENGUA === 'es';
const de = new Map(FILAS.map(f => [f[0], f[ORDEN.indexOf(LENGUA)]]));
/** La frase en la lengua del jugador, con {campos} reemplazados. */
export const tr = (t, d) => { const q = de.get(t) || t; return d ? q.replace(/\{(\w+)\}/g, (m, k) => d[k] ?? m) : q; };
export const cifra = n => Math.round(n).toLocaleString(LENGUA === 'es' ? 'es-CO' : LENGUA);
/** Traduce de una vez todo lo que ya viene escrito en la página. */
export function traducirPagina(doc = document) {
  doc.documentElement.lang = LENGUA === 'es' ? 'es-CO' : LENGUA; if (enEspanol) return; const w = doc.createTreeWalker(doc.body, 4); let n;
  while ((n = w.nextNode())) { const t = n.data.trim(); if (t && de.has(t)) n.data = n.data.replace(t, tr(t)); } for (const e of doc.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', tr(e.getAttribute('aria-label')));
}
