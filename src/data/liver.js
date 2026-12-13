// Checklist of preparation tasks, never a dosing or blood-order algorithm.
// NCH Pediatric Liver Transplant Protocol, updated 2021-05-04.
// Room layout and phase illustrations are identified separately on screen.
export const liverGroups = [
    {
        id: 'call', title: ['Index call', '呼び出し直後'], section: [0, 0],
        items: [
            ['bank', 'Blood Bank · 25391', '輸血部 · 25391', 'Weight-based PRBC, FFP and platelet holds. Discuss cryo with surgery.', '体重別に赤血球・FFP・血小板を確保。クリオの要否は外科と相談。'],
            ['lab', 'STAT lab · 25599', '検査室 · 25599', 'Alert the lab to the transplant and STAT samples.', '肝移植の予定と至急検体の対応を依頼。'],
            ['pharmacy', 'Pharmacy', '薬剤部', 'Order infusions. Confirm antibiotics and immunosuppression are ordered and in the room.', '持続薬を発注。抗菌薬・免疫抑制薬のオーダーと室内への到着を確認。'],
            ['tech', 'OR tech · pumps', '手術室スタッフ・ポンプ', 'Request pumps and verify the channel count against planned infusions.', 'ポンプを依頼し、予定する持続薬と必要チャンネル数を照合。'],
            ['ir', 'Difficult access?', 'ルート確保が難しそうなら', 'Review the need for a pre-op PICC or central line with IR.', '術前のPICC・中心静脈路をIVRに依頼するか検討。'],
            ['login', 'ROTEM + CLM', 'ROTEM・CLM', 'Check login and test label printing before the case.', 'ログインと検体ラベル印刷を開始前に確認。'],
        ],
    },
    {
        id: 'room', title: ['OR setup', '部屋準備'], section: [0, 2],
        items: [
            ['pumps', '2 IV poles · 3 Alaris bases', '点滴台2本・Alaris本体3台', 'NCH guide lists 4 regular and 4 syringe channels. Slide 9 shows 12 pumps. Confirm actual needs.', '手順書は通常4＋シリンジ4。講義スライド9は12台。実際の構成を確認。'],
            ['heat', 'Warming', '保温', 'Room, warming lights, underbody warmer, upper warmer for larger patients, head and limb covers, core temperature.', '室温、加温灯、下敷き型加温、大きい患児の上体加温、頭・四肢の被覆、深部体温。'],
            ['monitor', 'Monitoring', 'モニター', 'Upper SpO₂, cerebral and left renal NIRS, ECG, Zoll and pads. Prepare gastric tube and Foley.', '上肢SpO₂、脳・左腎NIRS、心電図、Zollとパッド。胃管、尿道カテーテルを準備。'],
            ['belmont', 'Belmont + fluid warmers', 'Belmont・輸液加温器', 'Plasma-Lyte or Normosol for setup. Identify the fastest route and check flow before use.', 'Plasma-LyteまたはNormosolで準備。高流量ルートを決め、使用前に流量を確認。'],
            ['abl', 'ABL and supplies', 'ABL・予備物品', 'Blood gas analyzer, syringes, tubes, labels, backup tubing, drugs and blood storage.', '血ガス装置、シリンジ、採血管、ラベル、予備回路、薬剤と製剤の保管場所。'],
        ],
    },
    {
        id: 'lines', title: ['Lines', 'ライン'], section: [0, 3],
        items: [
            ['kits', 'Access cart', '穿刺物品', 'Ultrasound and sterile covers, IJ kits, RIC 7 / 8.5 Fr and micropuncture 4 / 5 Fr.', 'エコー・滅菌カバー、内頸静脈セット、RIC 7／8.5 Fr、マイクロパンクチャー4／5 Fr。'],
            ['art', 'Arterial pressure + sampling', '動脈圧・採血', 'Radial sets, wrist roll and triple transducer. If bilateral, designate one for sampling and keep the other tracing.', '橈骨動脈セット、手関節枕、トリプルトランスデューサー。両側なら採血側と連続監視側を分ける。'],
            ['central', 'Central line / PICC', '中心静脈路・PICC', 'Plan CVP and the manifold for maintenance and vasoactive infusions. Slide 10 shows a separate insulin lumen.', 'CVP、維持輸液・循環作動薬のマニホールドを割り当てる。講義10ではインスリン専用ルーメンも例示。'],
            ['piv', 'Large-bore PIV × 2–3', '大口径末梢路 2〜3本', 'Slide 10 specifies at least one upper limb route. Plan the rapid route via RIC, central or largest suitable PIV.', '講義10では少なくとも1本は上肢。急速輸血はRIC、中心静脈路または適した最大口径末梢路を想定。'],
            ['warmline', 'Two fluid paths', '加温・非加温の2系統', 'Plan a warmed PIV and a separate non-warmed PIV for platelets or cryo. Label and retest after positioning.', '加温する末梢路と血小板・クリオ用の非加温末梢路。ラベルを付け体位決定後に再確認。'],
        ],
    },
    {
        id: 'infusions', title: ['Infusions', '持続薬'], section: [1, 0],
        items: [
            ['carrier', 'Carrier and pressors', 'キャリア・循環作動薬', 'Maintenance fluid, D5 vs D10 plan, vasopressin, epinephrine and norepinephrine.', '維持液、D5／D10の計画、バソプレシン、アドレナリン、ノルアドレナリン。'],
            ['manifold', 'Manifold', 'マニホールド', 'Review CaCl₂, vecuronium, fentanyl, insulin and furosemide. Check units, compatibility and pump settings.', '塩化Ca、ベクロニウム、フェンタニル、インスリン、フロセミド。単位、配合、ポンプ設定を照合。'],
            ['standby', 'Standby infusions', '待機薬', 'Dexmedetomidine after reperfusion per guide. Discuss antifibrinolytic, heparin and dextran plans with surgery.', '手順書でデクスメデトミジンは再灌流後。抗線溶薬、ヘパリン、デキストランは外科と相談。'],
        ],
    },
    {
        id: 'syringes', title: ['Syringes', 'シリンジ'], section: [1, 2],
        items: [
            ['induction', 'Induction set', '導入用', 'Induction agent, lidocaine, rocuronium or cisatracurium, fentanyl, succinylcholine.', '導入薬、リドカイン、ロクロニウムまたはシスアトラクリウム、フェンタニル、スキサメトニウム。'],
            ['rescue', 'Rescue preparations', '緊急用', 'Separate epinephrine strengths. Check CaCl₂, phenylephrine, vasopressin, bicarbonate and albumin.', 'アドレナリンは濃度別に区別。塩化Ca、フェニレフリン、バソプレシン、重炭酸、アルブミンを確認。'],
            ['available', 'Available on request', '依頼時に調製', 'Magnesium, furosemide, regular insulin and dextrose. Mannitol if requested.', 'Mg、フロセミド、レギュラーインスリン、ブドウ糖。マンニトールは要請時。'],
        ],
    },
    {
        id: 'samples', title: ['Labs', '採血'], section: [1, 4],
        items: [
            ['purple', 'Purple × 10', '紫 10本', 'CBC · one per set', '血算用。1セット1本。'],
            ['blue', 'Blue × 20', '青 20本', 'Two per set. One for PT/PTT/INR/fibrinogen and one for ROTEM.', '1セット2本。PT・PTT・INR・フィブリノゲン用とROTEM用。'],
            ['green', 'Lithium green × 5', 'リチウム緑 5本', 'Chem 10', '生化学（Chem 10）。'],
            ['syringe', 'ABL syringes × 20', 'ABLシリンジ 20本', 'Baseline pair in guide: gas with Na/K/iCa/glucose/H&H, plus gas with lactate.', '基準採血は手順書で2本。血ガス＋Na・K・iCa・血糖・H&Hと、血ガス＋乳酸。'],
        ],
    },
];

export const liverPhases = [
    ['induce', 'Induction', '導入', 'OR fridge, pads, NIRS baseline and access', '製剤を室内冷蔵庫へ。パッド、NIRS基準値、ルート確保。'],
    ['incision', 'Pre-incision', '切開前', 'Baseline ROTEM, gas, coagulation, CBC and lactate', '基準のROTEM、血ガス、凝固、血算、乳酸。'],
    ['timeout', 'Time-out', 'タイムアウト', 'Piggyback or bicaval clamp? Graft anatomy and bleeding risk', '下大静脈温存か両側遮断か。グラフト解剖と出血リスク。'],
    ['dissection', 'Dissection', '剥離期', 'Ascites and collaterals. Anticipate the IVC test clamp. Review labs at least hourly.', '腹水・側副血行とIVC試験遮断を意識。採血は少なくとも1時間ごと。'],
    ['anhepatic', 'Anhepatic', '無肝期', 'Review K, calcium, pH and warming. Get the estimated release time. ABG 15 min before reperfusion.', 'K・Ca・pH・保温を確認。解除予定を聞き、再灌流15分前に血ガス。'],
    ['reperfusion', 'Reperfusion', '再灌流', 'IVC release and portal release have different effects. Labs at +10 min, then every 30 min until closure.', 'IVC解除と門脈解除を区別。再灌流10分後、以降は閉腹まで30分ごとに採血。'],
    ['closure', 'Closure', '閉腹・搬送', 'Watch airway pressure during closure. Prepare ICU transport and handoff.', '閉腹時の気道内圧、移送準備とPICUへの申し送り。'],
];

export const liverTaskIds = new Set(liverGroups.flatMap(g => g.items.map(([id]) => id)));
