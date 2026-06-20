import { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Layers, 
  Cpu, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Shield, 
  Send, 
  UploadCloud, 
  Loader2, 
  Award, 
  RefreshCw, 
  FolderCheck,
  Compass,
  Zap,
  Activity
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart as RechartsBarChart, 
  Bar, 
  AreaChart, 
  Area
} from 'recharts';
import './App.css';

// Type definitions
type TabType = 'dashboard' | 'instructorDash' | 'learnerDash' | 'ingest' | 'metttc' | 'studentCoa' | 'ruleCheck' | 'feedbackLoop';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('student1');
  const [instructorFeedback, setInstructorFeedback] = useState<string>('');
  
  // Local state for instructor dynamic METT-TC predictor
  const [instructorMettTc, setInstructorMettTc] = useState({
    enemy: 70,
    terrain: 45,
    forces: 80
  });
  
  // Ontology Mock Data for original Dashboard Tab
  const conceptDistributionData = [
    { name: '부대속성 (Unit Attribute)', value: 12, fill: '#64748b' },
    { name: '기동로 (Route Object)', value: 10, fill: '#475569' },
    { name: '작전역 (Area Operation)', value: 9, fill: '#334155' },
    { name: '화력자산 (Firepower Asset)', value: 6, fill: '#1e293b' },
    { name: '통제선 (Control Line)', value: 5, fill: '#4f46e5' },
    { name: '보급로 (Supply Line)', value: 4, fill: '#3b82f6' },
  ];

  const relationDistributionData = [
    { name: 'Causal (원인-결과)', value: 6, fill: '#ef4444' },
    { name: 'Agency (행동주체)', value: 5, fill: '#64748b' },
    { name: 'Taxonomic (분류체계)', value: 4, fill: '#475569' },
    { name: 'Structural (구조적)', value: 3, fill: '#334155' },
    { name: 'Communication (통신협조)', value: 3, fill: '#3b82f6' },
  ];

  const triplePieData = [
    { name: 'S-R-O 주어식별', value: 44, fill: '#64748b' },
    { name: '관계검증', value: 25, fill: '#334155' },
    { name: '작전목적', value: 46, fill: '#3b82f6' }
  ];

  // Instructor Dashboard Mock Data
  const instructorClassAvgData = [
    { round: '1회차', avg: 68, min: 50, max: 80 },
    { round: '2회차', avg: 72, min: 55, max: 85 },
    { round: '3회차', avg: 78, min: 60, max: 90 },
    { round: '4회차', avg: 82, min: 65, max: 92 },
    { round: '5회차', avg: 89, min: 70, max: 98 }
  ];

  const instructorViolationStats = [
    { name: '도섭시 공병누락', qty: 14 },
    { name: '포병 사거리초과', qty: 9 },
    { name: '속도제한 위반', qty: 5 },
    { name: '민간소개령 미행', qty: 3 }
  ];

  // State for Global Counts (Data Loop demonstration)
  const [conceptCount, setConceptCount] = useState<number>(77);
  const [relationCount] = useState<number>(25);
  const [ruleCount, setRuleCount] = useState<number>(42);
  // @ts-ignore
  const [activeNolanCount, setActiveNolanCount] = useState<number>(59);
  
  // State for interactive features
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Ingest Page States
  const [isIngesting, setIsIngesting] = useState<boolean>(false);
  const [ingestProgress, setIngestProgress] = useState<number>(0);
  const [ingestCompleted, setIngestCompleted] = useState<boolean>(false);
  const [uploadedFiles] = useState<string[]>([
    '제1사단 야전작전교범_v2.pdf',
    '전술 기동 훈련 로그_2026.json'
  ]);

  // METT-TC & Scenario States
  const [mettTc, setMettTc] = useState({
    mission: 60, // 종심 깊이 (km)
    enemy: 70,   // 적 위협 강도 (%)
    terrain: 45, // 지형 제약 저항 (%)
    forces: 80,  // 가용 아군 자산 (%)
    time: 24,    // 작전 가용 시간 (hours)
    civilian: 30 // 민간 피해 우려 (%)
  });
  
  // Advanced Scenario Control States
  const [weather, setWeather] = useState<'sunny' | 'rain' | 'fog' | 'night'>('sunny');
  const [civilianEvac, setCivilianEvac] = useState<boolean>(false);

  const [aiBriefing, setAiBriefing] = useState<string>('');

  // Generative AI Dynamic Scenario Generator States
  const [isGeneratingScenario, setIsGeneratingScenario] = useState<boolean>(false);
  const [generatedScenario, setGeneratedScenario] = useState<{
    title: string;
    situation: string;
    mission: string;
    execution: string;
    logistic: string;
    command: string;
    checklists: string[];
  } | null>(null);

  // Student COA States (Upgraded for rich inputs)
  const [selectedCoa, setSelectedCoa] = useState<'coa1' | 'coa2'>('coa1');
  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(false);
  const [drawProgress, setDrawProgress] = useState<number>(0); // 0: None, 1: Drawing, 2: Finished
  const [chatInput, setChatInput] = useState<string>('');
  
  // COA Tactical inputs
  const [coaSpeed, setCoaSpeed] = useState<number>(35); // km/h
  const [coaArtilleryQty, setCoaArtilleryQty] = useState<number>(120); // rounds
  const [coaEngineerAttached, setCoaEngineerAttached] = useState<boolean>(false);

  // Placed symbols on Map
  const [placedSymbols, setPlacedSymbols] = useState<Array<{id: number, type: 'mech' | 'armor' | 'eng', name: string, x: number, y: number}>>([
    { id: 1, type: 'mech', name: '기보대대', x: 130, y: 350 }
  ]);
  const [activeSymbolType, setActiveSymbolType] = useState<'mech' | 'armor' | 'eng' | null>(null);

  const [chatMessages, setChatMessages] = useState<Array<{sender: 'user' | 'assistant', text: string, ref?: string}>>([
    { 
      sender: 'assistant', 
      text: '안녕하십니까, KNOWLEARN 지능형 전술 어시스턴트입니다. 현재 수립 중이신 [방책 1안(정면공격)]과 세부 속성(공병배속 여부, 기동속도)에 맞추어 실시간 교리 분석 피드백을 제공합니다. 군사용어 질문이나 방책 조언을 물어보십시오.' 
    }
  ]);

  // Rule Check States
  const [isRuleChecking, setIsRuleChecking] = useState<boolean>(false);
  const [ruleCheckDone, setRuleCheckDone] = useState<boolean>(false);
  const [showXaiModal, setShowXaiModal] = useState<string | null>(null);
  const [ruleCheckLogs, setRuleCheckLogs] = useState<Array<string>>([]);
  const [showPrintReport, setShowPrintReport] = useState<boolean>(false);
  // @ts-ignore
  const [evaluationScores, setEvaluationScores] = useState<{
    student: { suitability: number, feasibility: number, acceptability: number, distinguishability: number, completeness: number },
    ai: { suitability: number, feasibility: number, acceptability: number, distinguishability: number, completeness: number }
  }>({
    student: { suitability: 55, feasibility: 40, acceptability: 60, distinguishability: 70, completeness: 50 },
    ai: { suitability: 95, feasibility: 90, acceptability: 85, distinguishability: 95, completeness: 95 }
  });

  // Student performance and learning history dataset
  const getStudentRadarData = (studentId: string) => {
    if (studentId === 'student1') {
      return [
        { subject: '화력 운용력', A: 75, B: 90, fullMark: 100 },
        { subject: '기동 기동성', A: 68, B: 85, fullMark: 100 },
        { subject: '지형지물 활용', A: 85, B: 88, fullMark: 100 },
        { subject: '민간피해 방지', A: 92, B: 95, fullMark: 100 },
        { subject: '군수보급 협조', A: 55, B: 80, fullMark: 100 },
      ];
    } else if (studentId === 'student2') {
      return [
        { subject: '화력 운용력', A: 85, B: 90, fullMark: 100 },
        { subject: '기동 기동성', A: 78, B: 85, fullMark: 100 },
        { subject: '지형지물 활용', A: 90, B: 88, fullMark: 100 },
        { subject: '민간피해 방지', A: 45, B: 95, fullMark: 100 },
        { subject: '군수보급 협조', A: 82, B: 80, fullMark: 100 },
      ];
    } else {
      return [
        { subject: '화력 운용력', A: 50, B: 90, fullMark: 100 },
        { subject: '기동 기동성', A: 95, B: 85, fullMark: 100 },
        { subject: '지형지물 활용', A: 75, B: 88, fullMark: 100 },
        { subject: '민간피해 방지', A: 88, B: 95, fullMark: 100 },
        { subject: '군수보급 협조', A: 92, B: 80, fullMark: 100 },
      ];
    }
  };

  const studentsData = {
    student1: {
      id: 'student1',
      name: '소위 김철수',
      role: '기갑소대장 (기갑병과)',
      rank: '소위',
      avatar: '🎖️',
      summary: '도하 작전 기동 시 기동로 선정은 우수하나 기동 제어 및 공병 통합 제대 지휘 요령 보완 필요.',
      growthData: [
        { round: '1회차', score: 55, classAvg: 64 },
        { round: '2회차', score: 62, classAvg: 68 },
        { round: '3회차', score: 75, classAvg: 70 },
        { round: '4회차', score: 80, classAvg: 72 },
        { round: '5회차 (금일)', score: 95, classAvg: 74 }
      ],
      history: [
        { date: '2026-03-02', name: '제1사단 전초 방어 전술전', coa: '방책-A 정면방어', grade: 'C등급', score: 55, feedback: '기동로 선정 교리적 이해도가 우수하나 임진강 범람 대비 부교 가설 계획 누락.' },
        { date: '2026-03-20', name: '임진강 북부 전차 도섭 작전', coa: '방책-1 정면강습', grade: 'B등급', score: 62, feedback: '아-포병 화력 엄호 한계 사거리에 대한 사전 인식이 부재하여 종심 화력 공백 발생.' },
        { date: '2026-04-05', name: '기보대대 종심 기동 대전', coa: '방책-2 우측기습', grade: 'A등급', score: 75, feedback: '공병 부가 가설 배속 및 포병 타격 시간 정합이 보완되어 기동 지연 원천 배제.' },
        { date: '2026-04-22', name: '평양-개성 축선 종심돌파', coa: '방책-1 전술공격', grade: 'A등급', score: 80, feedback: '적 대전차 진지 무력화를 위한 사단 사거리 기동 화력 협조가 아주 기민함.' },
        { date: '2026-05-12', name: '임진강 도하 기동 전술훈련', coa: '방책-2 우회도섭', grade: 'S등급', score: 95, feedback: '공병 교량 가설 지원과 포병 엄호 계획이 융합된 금일 최고 전술 방책 선정.' }
      ]
    },
    student2: {
      id: 'student2',
      name: '중위 이영희',
      role: '보병중대장 (보병병과)',
      rank: '중위',
      avatar: '🛡️',
      summary: '방어 작전 교리에 우수하며, 군수 지원 지속도 및 기상 제한 요소에 따른 전술 탄력성이 매우 안정적.',
      growthData: [
        { round: '1회차', score: 70, classAvg: 64 },
        { round: '2회차', score: 72, classAvg: 68 },
        { round: '3회차', score: 78, classAvg: 70 },
        { round: '4회차', score: 85, classAvg: 72 },
        { round: '5회차 (금일)', score: 88, classAvg: 74 }
      ],
      history: [
        { date: '2026-02-15', name: '철원 계곡 대전차 방어 전투', coa: '방책-2 거점방어', grade: 'A등급', score: 70, feedback: '방어 거점 진지 구축이 견고하고 차단선 군수 지원 예비율 확보율 안정적.' },
        { date: '2026-03-05', name: '연천 전초 기습 침투 기동전', coa: '방책-1 강습기습', grade: 'A등급', score: 72, feedback: '은밀 침투 기동성은 탁월하나 측면 기계화 부대 포병 연계 지원 미흡.' },
        { date: '2026-03-25', name: '파주 야간 침투 우회 공세전', coa: '방책-1 우측우회', grade: 'A등급', score: 78, feedback: '강한 밤기상 및 수중 안개 저항을 감안한 지형 활용 우회 기동 축선 선정 우수.' },
        { date: '2026-04-10', name: '한강 하구 수륙 기동 타격', coa: '방책-2 우회도섭', grade: 'A등급', score: 85, feedback: '전투공병 상륙 도하 장장비 제어를 위한 통합 지휘 조율력 정상 작동 확인.' },
        { date: '2026-05-12', name: '임진강 도하 기동 전술훈련', coa: '방책-1 정면돌파', grade: 'A등급', score: 88, feedback: '기상 폭우 시의 하천 팽창 시뮬레이션을 전방 기동로 제어에 기민하게 대입함.' }
      ]
    },
    student3: {
      id: 'student3',
      name: '대위 박민수',
      role: '전투공병대대 작전장교',
      rank: '대위',
      avatar: '⚙️',
      summary: '장애물 극복 및 부교 전술 가설 전문가로서 야전 제대 지휘 정합성이 국방 전술 교과서 수준으로 정밀함.',
      growthData: [
        { round: '1회차', score: 80, classAvg: 64 },
        { round: '2회차', score: 85, classAvg: 68 },
        { round: '3회차', score: 90, classAvg: 70 },
        { round: '4회차', score: 92, classAvg: 72 },
        { round: '5회차 (금일)', score: 96, classAvg: 74 }
      ],
      history: [
        { date: '2026-01-10', name: '강원 화악산 대장애물 극복', coa: '방책-1 공병지원', grade: 'A등급', score: 80, feedback: '전투공병 자산 전방 지휘는 훌륭하나 화력 통합 연동 프로세스 지연 개선 요망.' },
        { date: '2026-02-01', name: '춘천-홍천 축선 지연 전술', coa: '방책-2 지연통제', grade: 'A등급', score: 85, feedback: '적 전술 예상도 도출이 컴퓨터 수준으로 정확하고 아방 기만 진지 구축 완벽.' },
        { date: '2026-02-28', name: '임진강 전 기동 가교 전술', coa: '방책-2 가설돌파', grade: 'S등급', score: 90, feedback: '도섭 구간 가교 통과 시간 연산 및 안전율이 야전 교과서 수준의 모범 정합.' },
        { date: '2026-03-18', name: '철원 도하 침투 화력공동전', coa: '방책-1 전술기동', grade: 'S등급', score: 92, feedback: '아-포병 화력 배율 한계 제어와 아-공병 소대장 간 통합 무선망 확보 완벽.' },
        { date: '2026-05-12', name: '임진강 도하 기동 전술훈련', coa: '방책-2 우측우회', grade: 'S등급', score: 96, feedback: '하천 범람 조건 하에 교리적 화력 공백 지점을 원천 차단한 군 지휘 결심의 백미.' }
      ]
    }
  };

  // Synthesis & Self-Evolving AI states for P5
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [synthesisProgress, setSynthesisProgress] = useState<number>(0);
  const [synthesisDone, setSynthesisDone] = useState<boolean>(false);

  // Success message handler
  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Effect to automatically push feedback message when student alters COA configuration
  useEffect(() => {
    if (activeTab !== 'studentCoa') return;
    
    let feedbackText = "";
    if (selectedCoa === 'coa1') {
      feedbackText = `[KNOWLEARN 실시간 방책 분석] 현재 기획 중이신 [방책 1안: 정면공격]은 최단거리 종심 관통이 가능하나, 공병 배속이 누락될 시 하천 장애물 도섭 교리 위배(모순)가 감지됩니다. (현재 속도: ${coaSpeed}km/h)`;
      if (coaEngineerAttached) {
        feedbackText += " [공병배속 활성화] 공병 부교가설중대 지원이 성공적으로 할당되어 정면 강하도 도섭이 교리 정합 판정을 받게 됩니다!";
      } else {
        feedbackText += " ⚠ 경고: 공병 소대가 비활성화되어 하천 지점에서 기동 차단 위험이 극도로 큽니다.";
      }
    } else {
      feedbackText = `[KNOWLEARN 실시간 방책 분석] [방책 2안: 우측 간접우회]로 전환되었습니다. 기존 안전 교량을 경유하므로 공병 배속이 필요치 않아 안전성이 극대화되나, 우회 기동축이 길어져 시간 내 목표 도달 검증이 필수적입니다.`;
    }

    setChatMessages((prev) => [
      ...prev,
      { sender: 'assistant', text: feedbackText }
    ]);
  }, [selectedCoa, coaSpeed, coaEngineerAttached, activeTab]);

  // METT-TC & Scenario dynamic content generation
  useEffect(() => {
    const { mission, enemy, forces, civilian } = mettTc;
    let brief = "";

    // Weather impact briefing
    let weatherImpact = "";
    if (weather === 'rain') {
      weatherImpact = " [기상: 폭우] 현재 폭우로 인해 전 작전지역의 하천 수위가 2m 이상 팽창하고 교량 유실 위험성이 증가하여, 아군 전차의 단독 하천 강습도섭 룰이 전면 중단됩니다. 공병 교량 가설 소대 지원 혹은 도하 지점 우회 기동 전술이 강제됩니다.";
    } else if (weather === 'fog') {
      weatherImpact = " [기상: 안개] 짙은 안개(시정 100m 이하)로 장거리 레이저 표적 지시기 및 고도 감시 자산의 정밀 탐지 성능이 70% 제약됩니다. 레이저 유도 포탄보다는 레이더 및 기포 음향 대체 감지 노드 연동을 제한 권장합니다.";
    } else if (weather === 'night') {
      weatherImpact = " [기상: 야간] 야간 작전 돌입으로 적 감시 자산에 대한 아군 피탐율이 40% 저하(차폐성 극대화)되나, 산악 지형 기동 속도가 평균 40% 지연되어 24시간 내 돌파 가능 룰 정합성이 위협받을 수 있습니다.";
    } else {
      weatherImpact = " [기상: 맑음] 주간 기상 극도로 양호하여 아군 공중 화력 유도 및 주공 대대의 정속 고속 기동로 확보가 최적 수준입니다.";
    }

    // Civilian Evacuation effect
    let evacImpact = "";
    if (civilianEvac) {
      evacImpact = " [민간요소: 대피령발령] 교관 통제관에 의해 시나리오 내 민간인 전원 소개령이 정식 발령되었습니다. 주공의 정면 관통축인 도시 통제 제한 룰이 일시 해제되어 최단 종심 고속 돌파 방책 수립이 허용됩니다.";
    } else {
      if (civilian > 50) {
        evacImpact = ` [민간요소: 대피령미발령] 민간 피해 우려(${civilian}%)가 상존하는 가운데 대피 통제가 불가해, 도심지 중심 관통 전술 수립 시 심각한 부수 피해 모순 감지 경고가 발동됩니다. 외곽 회피 전술 기동이 의무화됩니다.`;
      }
    }

    // Base intelligence logic
    if (enemy > 65 && forces > 60) {
      brief = `적의 포병 종심 대포병 사거리 위협 강도(${enemy}%)가 심각하지만 아군 기동 및 화력 배속비(${forces}%)가 막강하므로, 선제적 포병 억제 사격을 주도한 후 화력 연계식 종심 관통 우회 기동을 최우선 시나리오로 확정합니다.`;
    } else if (enemy > 65 && forces <= 60) {
      brief = `적 전력 대비 아군의 배속 자산(${forces}%)이 상대적으로 제한됩니다. 주간 정면 충돌 작전 시 전술 위배 확률이 증대되므로, 방어 진지 유인 및 후방 교란 교리 전술로 시나리오 우회를 제안합니다.`;
    } else {
      brief = `적 방어선 강도가 취약하며 아군 여건이 최고 수준입니다. 종심 ${mission}km 선의 적 핵심 거점을 기동 개시 12시간 내 정밀 공중 타격하는 정공 기동 전술이 정밀 추천됩니다.`;
    }

    setAiBriefing(brief + weatherImpact + evacImpact);
  }, [mettTc, weather, civilianEvac]);

  // Handle Dynamic Scenario Generation Simulation (Generative AI RAG Engine)
  const handleGenerateScenario = () => {
    setIsGeneratingScenario(true);
    triggerSuccess("AI RAG 엔진이 군사 온톨로지 지식베이스 및 작전 교범을 결합하여 실시간 훈련 시나리오 설계 구동 중...");
    
    setTimeout(() => {
      const weatherText = {
        sunny: '맑음 (공중 폭격 및 가시 전 장거리 정밀 화력 지원 최적기)',
        rain: '폭우 (강수량 150mm 범람 수준, 하천 도강 작전 제한, 공병교량 가설 소대 영구 배속 필수)',
        fog: '안개 (시정 100m 미만, 공중 표적 획득 지연, 음향 감지 노드 백업 가동 가능)',
        night: '야간 (피탐 차폐율 40% 향상되나 지형 기동 속도 40% 저하로 유효 작전 한계 시간 단축)'
      }[weather] || '맑음';

      const evacText = civilianEvac 
        ? '민간인 강제 대피령(소개령) 정식 완료 (도심지 중심 기동 차단 제한 해제)' 
        : `민간 대피령 미발령 (도시 지역 부수적 피해 우려 ${mettTc.civilian}%, 외곽 우회 작전 권고)`;

      const newScenario = {
        title: `⚡ 제1보병사단 전술훈련 제${Math.floor(Math.random() * 90) + 10}호 작전명령 시나리오`,
        situation: `정면 약 ${mettTc.mission}km 아군 기동 축선 상에 적 제12보병사단 1개 전차연대(적 위협 ${mettTc.enemy}%)가 완강한 기동 방어진지를 구축함. 기상 조건은 ${weatherText}으로 가시 관측 및 기동 제한 사항 발생 중.`,
        mission: `사단 작전 지시에 의거, 주공 기계화보병대대는 기동을 개시하여 최단 시간 내에 임진강 도하 장애물을 극복하고 종심 ${mettTc.mission}km 지점의 적 후방 포병 진지를 정밀 격멸 제압함.`,
        execution: `1) 주공 대대는 기상 조건인 [${weatherText}]을 극복하기 위해 ${weather === 'rain' ? '전투공병대대 교량 세력을 영구 배속받아 신속한 하천 교량 부교를 가설함' : '정속 주공 기동로를 확보하여 신속 강습 돌파를 시도함'}. 2) ${evacText}을 준수하여 공격 경로를 구체 설계함. 3) 가용 작전 시간인 ${mettTc.time}시간 내 작전 완료 목표를 설정함.`,
        logistic: `단거리 기동에 따른 보급 지속성(Forces: ${mettTc.forces}%)을 고려하여 탄약 및 유류 보급 재보급소(R3)를 작전지구 정후방 5km 지점에 고정 전개 배속함.`,
        command: `대대 무전 주파수는 제3전술대역 324.5MHz 고정 기동. GPS 위성 안개/폭우 전파 재밍 대비 대체 도하 무전기 가동.`,
        checklists: [
          `🎯 [교리 검증 1] 폭우 지형 장애물 극복을 위한 공병 교량 부교 자산 적시 배속 여부 (가중치: 35%)`,
          `🎯 [교리 검증 2] 적 대포병 포격 제압용 사단 포병 화력 사격량 120발 이상 설정 여부 (가중치: 35%)`,
          `🎯 [교리 검증 3] 제한 시간 (${mettTc.time}시간) 대비 기동 수립 속도의 정합성 판정 (가중치: 30%)`
        ]
      };

      setGeneratedScenario(newScenario);
      setIsGeneratingScenario(false);
      triggerSuccess("전술 작전 시나리오 동적 생성 완료! 작전 지시서 및 채점 가이드가 도출되었습니다.");
    }, 1200);
  };

  // Handle PDF parsing process simulation
  const handleStartIngest = () => {
    setIsIngesting(true);
    setIngestProgress(10);
    setIngestCompleted(false);

    const interval = setInterval(() => {
      setIngestProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsIngesting(false);
          setIngestCompleted(true);
          setConceptCount(prevCount => prevCount + 2); // Extracting 2 new concepts
          setRuleCount(prevCount => prevCount + 1); // Extracting 1 new rule
          triggerSuccess("야전교범 분석 및 지식 객체 분해 완료! (지식 그래프에 3개 노드가 새롭게 매핑되었습니다.)");
          return 100;
        }
        return prev + 15;
      });
    }, 400);
  };

  // Handle Chat Input Simulation
  const handleChatSend = (textToSend?: string) => {
    const query = textToSend || chatInput;
    if (!query.trim()) return;

    const userMsg = { sender: 'user' as const, text: query };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    // Simulated chatbot answers depending on keywords
    setTimeout(() => {
      let replyText = "해당 군사 룰과 전술에 상응하는 지식 그래프 노드가 검색 중입니다. 교리적으로는 아군의 측방 엄호 배치가 요구됩니다.";
      let reference = "야전교범 제2권-기동론 제45조";

      if (query.includes('방책') || query.includes('절차') || query.includes('단계') || query.includes('안내') || query.includes('수립')) {
        replyText = "합참 지휘결심 절차 및 육군 전술 교리에 따른 표준 방책수립(COA Development) 5단계 절차는 다음과 같습니다:\n\n1. 아군 행동방책 구상 (적 위협 조건 하 임무달성을 위한 기동 형태 및 축선 결정)\n2. 전투력 배분 및 부대 전개 (사단 배속 기갑, 전차, 전투공병대대 자산 적재적소 배치)\n3. 기동 및 작전 수행 계획 구상 (도섭 지점 부교 가설 등 핵심 장애지물 극복 방안 수립)\n4. 지휘 통제 및 전술 통신 수립\n5. 방책 구체화 및 전술 심볼 배치 명문화\n\nKNOWLEARN 지휘결심 RAG v3.2 엔진에 질문하시면, 작성하신 작전 화살표와 심볼 배치에서 지식 온톨로지 기반의 교리 위배 오류(Rule Violation)를 자동으로 매핑 검증해 줍니다.";
        reference = "합동야전교범-합동 작전 기획 지침 제7장 (방책 수립 절차)";
      } else if (query.includes('엄호') || query.includes('화력')) {
        replyText = "보병 대대 기동 시 화력 지원 한계선을 극복하기 위해서는, 주공의 선두 기동 부대가 기동하기 전 사단 포병 자산이 기동 지원 사거리(최대 18km) 내로 전진 배치 완료되어 있어야 기동 중 전술 모순을 피할 수 있습니다.";
        reference = "포병 전술 야전교범 제3장 제2절 (화력 지원 원칙)";
      } else if (query.includes('도하') || query.includes('하천')) {
        replyText = "폭 30m 이상의 하천 지형 극복 시, 일반 기계화 부대는 단독 도하 능력이 제한되므로 반드시 공병 대대의 교량 부교 자산 지원 배치가 사전에 완료되어야 하며, 불이행 시 전술적 정합성 규칙에 위배됩니다.";
        reference = "공병 야전공정교범 제5장 (장애물 극복 전술)";
      } else if (query.includes('야간')) {
        replyText = "야간 기동 시 기동 속도는 주간 대비 40% 저하를 기준값으로 온톨로지가 파싱하며, 적 야간 감시 자산을 우회하기 위해 계곡 지형지물을 활용한 차폐 기동 경로 설정이 권장됩니다.";
        reference = "보병 야전교범 제4권-야간 작전 규정";
      }

      setChatMessages(prev => [...prev, { sender: 'assistant', text: replyText, ref: reference }]);
    }, 800);
  };

  // Handle tactical drawing simulation
  const handleStartDrawing = () => {
    setIsDrawingMode(true);
    setDrawProgress(1);
    
    // Simulate drawings appearing on map
    setTimeout(() => {
      setDrawProgress(2);
      setIsDrawingMode(false);
      triggerSuccess(`[${selectedCoa === 'coa1' ? '방책 1안' : '방책 2안'}] 전술 기동로 및 화력선 시각화 완료! (기동속도: ${coaSpeed}km/h, 공병지원: ${coaEngineerAttached ? '배속완료' : '배속없음'})`);
    }, 1500);
  };

  // Add Interactive Symbol Map Placement Handler
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!activeSymbolType) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);

    const names = {
      mech: '기보대대',
      armor: '전차대대',
      eng: '공병소대'
    };

    const newSymbol = {
      id: Date.now(),
      type: activeSymbolType,
      name: `${names[activeSymbolType]}_${placedSymbols.length + 1}`,
      x,
      y
    };

    setPlacedSymbols((prev) => [...prev, newSymbol]);
    setActiveSymbolType(null); // Clear selected symbol cursor after single placement
    triggerSuccess(`[${names[activeSymbolType]}] 부대 심볼이 전술 지도 (${x}px, ${y}px) 좌표에 드래그 배치되었습니다!`);
  };

  // Run Rule Checking engine simulation
  const handleRuleCheck = () => {
    if (isRuleChecking) return;
    setIsRuleChecking(true);
    setRuleCheckDone(false);
    setRuleCheckLogs([]);

    const rawLogs = [
      "⚡ [KNOWLEARN AI Core] 전술 방책 추론 서버 연결 활성화... [정상]",
      `📂 교육생 방책 속성 정보 파싱: [${selectedCoa === 'coa1' ? '방책 1안 정면공격' : '방책 2안 우측우회'}], 목표속도: ${coaSpeed}km/h, 배탄량: ${coaArtilleryQty}발, 공병배속: ${coaEngineerAttached ? '배속 완료' : '미배속'}`,
      "🔍 지식베이스 군사용어 야전교범(Ruleset #42) 파싱 테이블 동기화 완료.",
      "⚙️ [추론단계 1/3] 하천 극복 전술교리 (장애정복 야전교범 제5-2조) 정합성 추론 중...",
      (selectedCoa === 'coa1' && !coaEngineerAttached) 
        ? "❌ [교리위배] 임진강 장애물 도섭 시 공병 교량 가설 세력이 배속되어야 하나 미배속 상태로 주공 기동 불가 우려!"
        : "✅ [교리부합] 장애물 극복 공병 배속 확인 및 하천 극복 전술 지원 기동 계획 부합.",
      "⚙️ [추론단계 2/3] 제대별 목표 기동속도 및 시간적 정합성 분석 중...",
      (coaSpeed > 30)
        ? "❌ [교리위배] 장애물 지대 통과 속도 및 교리 기동속도 초과! 속도 과조정 확인 요망."
        : "✅ [교리부합] 기동 속도 속성 교리 기준치 충족.",
      "⚙️ [추론단계 3/3] 배 속 탄약량 및 군수 보급 타당성 대조 중...",
      (coaArtilleryQty < 50)
        ? "⚠️ [전술권고] 목표 타격 및 장애물 개척 연막 사격을 위해 추가 배탄(최소 50발 이상) 권장."
        : "✅ [교리부합] 배탄량 및 화력 계획 전술 요구량 충족.",
      "🏁 [검증종료] 지휘결심 검증 완료!"
    ];

    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx < rawLogs.length) {
        const nextLog = rawLogs[currentIdx];
        setRuleCheckLogs((prev) => [...prev, nextLog]);
        currentIdx++;
      } else {
        clearInterval(interval);
        setIsRuleChecking(false);
        setRuleCheckDone(true);
        triggerSuccess("전술 Rule 검증 및 AI 교리 대조 추론이 완료되었습니다.");
      }
    }, 450);
  };

  // Handle Best-COA Synthesis simulation
  const handleStartSynthesis = () => {
    setIsSynthesizing(true);
    setSynthesisProgress(10);
    setSynthesisDone(false);

    const interval = setInterval(() => {
      setSynthesisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSynthesizing(false);
          setSynthesisDone(true);
          setConceptCount(prevCount => prevCount + 5); // 5 Core new optimized tactical rules integrated
          triggerSuccess("합성 도출 성공! Golden-COA가 군 지식 그래프에 학습 전파되어 차세대 적 작전 예상 시나리오에 대입 완료되었습니다.");
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  const radarData = [
    { subject: '화력 운용력', A: 45, B: 95, fullMark: 100 },
    { subject: '기동 기동성', A: 50, B: 85, fullMark: 100 },
    { subject: '지형지물 활용', A: 75, B: 90, fullMark: 100 },
    { subject: '민간피해 방지', A: 90, B: 95, fullMark: 100 },
    { subject: '군수보급 협조', A: 35, B: 80, fullMark: 100 },
  ];

  return (
    <div className="app-container">
      {/* Toast Notification for Interactivity */}
      {successMessage && (
        <div className="success-overlay">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* HEADER SECTION (KnowlearnEXP Dark Navy theme) */}
      <header className="app-header">
        <div className="header-left">
          <div className="logo-container">
            <Compass className="text-blue-500" size={24} style={{ color: '#3b82f6' }} />
            <span className="logo-text">KnowlearnMIL</span>
            <span className="logo-tag">지휘결심 지원 체계</span>
          </div>
          <div className="header-meta">
            <div className="meta-item">
              <Shield size={14} style={{ color: '#d97706' }} />
              <span>보안등급: 군사비밀 (II급)</span>
            </div>
            <div className="meta-item">
              <Zap size={14} style={{ color: '#16a34a' }} />
              <span>추론 엔진: 놀런 RAG v3.2</span>
            </div>
          </div>
        </div>

        <div className="header-right">
          <div className="meta-item" style={{ marginRight: '16px', fontSize: '13px' }}>
            <span style={{ color: '#94a3b8' }}>도메인:</span>
            <span style={{ color: '#fff', fontWeight: 600, marginLeft: '4px' }}>admin</span>
          </div>
          <button className="btn-workspace" onClick={() => triggerSuccess("워크스페이스 모드 전환 준비 중...")}>
            <Layers size={14} />
            <span>제1보병사단 전술훈련 #74</span>
          </button>
        </div>
      </header>

      {/* BODY CONTENT & SIDEBAR WRAPPER */}
      <div className="main-wrapper">
        {/* SIDEBAR (KnowlearnEXP structure) */}
        <aside className="app-sidebar">
          <div className="menu-group">
            <span className="menu-title">훈련 제어판</span>
            <div style={{ paddingLeft: '8px', borderLeft: '2px dashed #cbd5e1', marginLeft: '6px', display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
              <div 
                className={`menu-item menu-item-sub ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
                style={{ fontSize: '11.5px', padding: '6px 10px', height: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>📈</span>
                <span style={{ fontWeight: activeTab === 'dashboard' ? 'bold' : 'normal' }}>온톨로지 종합 대시보드</span>
              </div>
              <div 
                className={`menu-item menu-item-sub ${activeTab === 'instructorDash' ? 'active' : ''}`}
                onClick={() => setActiveTab('instructorDash')}
                style={{ fontSize: '11.5px', padding: '6px 10px', height: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>👨‍🏫</span>
                <span style={{ fontWeight: activeTab === 'instructorDash' ? 'bold' : 'normal' }}>교관용 종합 관제판</span>
              </div>
              <div 
                className={`menu-item menu-item-sub ${activeTab === 'learnerDash' ? 'active' : ''}`}
                onClick={() => setActiveTab('learnerDash')}
                style={{ fontSize: '11.5px', padding: '6px 10px', height: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>🎖️</span>
                <span style={{ fontWeight: activeTab === 'learnerDash' ? 'bold' : 'normal' }}>학습자용 개인 대시보드</span>
              </div>
            </div>
          </div>

          <div className="menu-group">
            <span className="menu-title">사전메뉴 (지휘결심 기초)</span>
            <div 
              className={`menu-item menu-item-sub ${activeTab === 'ingest' ? 'active' : ''}`}
              onClick={() => setActiveTab('ingest')}
            >
              <span>[P1] 교범 지식 수집</span>
            </div>
            <div 
              className={`menu-item menu-item-sub ${activeTab === 'metttc' ? 'active' : ''}`}
              onClick={() => setActiveTab('metttc')}
            >
              <span>[P2] 훈련 시나리오 관리</span>
            </div>
          </div>

          <div className="menu-group">
            <span className="menu-title">실행 및 지원 (방책 수립)</span>
            <div 
              className={`menu-item menu-item-sub ${activeTab === 'studentCoa' ? 'active' : ''}`}
              onClick={() => setActiveTab('studentCoa')}
            >
              <span>[P3] 학생용 방책 지도</span>
            </div>
          </div>

          <div className="menu-group">
            <span className="menu-title">지능형 의사결정</span>
            <div 
              className={`menu-item menu-item-sub ${activeTab === 'ruleCheck' ? 'active' : ''}`}
              onClick={() => setActiveTab('ruleCheck')}
            >
              <span>[P4] 전술 Rule 검증</span>
            </div>
          </div>

          <div className="menu-group">
            <span className="menu-title">사후 분석 및 환류</span>
            <div 
              className={`menu-item menu-item-sub ${activeTab === 'feedbackLoop' ? 'active' : ''}`}
              onClick={() => setActiveTab('feedbackLoop')}
            >
              <span>[P5] 데이터 루프 피드백</span>
            </div>
          </div>

          <div className="sidebar-footer">
            <div className="footer-info">
              <span>WORKSPACE</span>
              <span style={{ fontWeight: 'bold', color: '#1e293b' }}>#74</span>
            </div>
            <div className="footer-info">
              <span>ACTIVE DOMAIN</span>
              <span style={{ fontWeight: 'bold', color: '#1e293b' }}>#18 (전술)</span>
            </div>
          </div>
        </aside>

        {/* MAIN DISPLAY AREA */}
        <main className="content-container">
          {/* Global Heading */}
          {/* Global Heading */}
          <div className="page-header">
            <div>
              <h1 className="page-title">
                {activeTab === 'dashboard' && "📈 온톨로지 종합 대시보드"}
                {activeTab === 'instructorDash' && "👨‍🏫 교관용 전술 훈련 종합 관제판"}
                {activeTab === 'learnerDash' && "🎖️ 학습자용 개인 성장 대시보드"}
                {activeTab === 'ingest' && "[P1] 야전교범 지식 분해 및 온톨로지 수집"}
                {activeTab === 'metttc' && "[P2] 훈련 통제 및 임무시나리오 관리"}
                {activeTab === 'studentCoa' && "[P3] 학생용 방책 수립 및 지도 드로잉"}
                {activeTab === 'ruleCheck' && "[P4] 실시간 교리 기반 전술 Rule 검증"}
                {activeTab === 'feedbackLoop' && "[P5] 최선 방책(Golden-COA) 합성 및 차세대 AI 재학습"}
              </h1>
              <p className="page-subtitle">
                {activeTab === 'dashboard' && "군사 지식 그래프 구축 상태, 지식 트리플 구성 및 개념/관계사전 분포 현황을 모니터링합니다."}
                {activeTab === 'instructorDash' && "학급 전체의 훈련 성과 통계, 성적 분포, 교리 준수도 상태를 종합 관제하는 대시보드입니다."}
                {activeTab === 'learnerDash' && "나의 개인 성적 향상 곡선, 전술 다차원 역량, 과거 평가 히스토리를 입체적으로 확인합니다."}
                {activeTab === 'ingest' && "야전교범(PDF) 및 야전훈련로그 파일을 형태소 분해하여 군사 온톨로지 지식 개체로 파싱합니다."}
                {activeTab === 'metttc' && "기상, 민간소개, 지형 및 METT-TC 상황 인자를 제어하여 실시간 입체적 적 작전 예상 시나리오를 지능형 구성합니다."}
                {activeTab === 'studentCoa' && "전술 지도 위에 부대 부호를 직접 배치하거나 작전 기동 경로를 드로잉하고, AI 전술 어시스턴트의 가이드를 받습니다."}
                {activeTab === 'ruleCheck' && "학생이 설계한 작전 방안과 AI 추천 방안을 Split Screen으로 동시 분석하여, 전술적 위배 모순(Rule Violation)을 실시간 자동 감지합니다."}
                {activeTab === 'feedbackLoop' && "오늘 최종 승인 완료된 다수의 우수 전술 방책들을 융합해 최적의 교리 준수안(Golden-COA)을 도출하고 재학습을 기동합니다."}
              </p>
            </div>
          </div>


          {/* TAB CONTENTS (Fade in effect) */}
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
            
            {/* 1. DASHBOARD OVERVIEW TAB */}
            {activeTab === 'dashboard' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* 6 STATE CARDS */}
                <section className="summary-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                  <div className="summary-card">
                    <div className="card-icon-box" style={{ backgroundColor: 'var(--concept-blue-bg)', color: 'var(--concept-blue)' }}>
                      <BookOpen size={20} />
                    </div>
                    <div className="card-info">
                      <span className="card-num" style={{ color: 'var(--concept-blue)' }}>{conceptCount}</span>
                      <span className="card-label">군사 개념사전</span>
                      <span className="card-sub">27개 전술 범주</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="card-icon-box" style={{ backgroundColor: 'var(--relation-purple-bg)', color: 'var(--relation-purple)' }}>
                      <Layers size={20} />
                    </div>
                    <div className="card-info">
                      <span className="card-num" style={{ color: 'var(--relation-purple)' }}>{relationCount}</span>
                      <span className="card-label">전술 관계사전</span>
                      <span className="card-sub">11개 세부 속성</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="card-icon-box" style={{ backgroundColor: 'var(--action-orange-bg)', color: 'var(--action-orange)' }}>
                      <Cpu size={20} />
                    </div>
                    <div className="card-info">
                      <span className="card-num" style={{ color: 'var(--action-orange)' }}>{ruleCount}</span>
                      <span className="card-label">지식 전술룰</span>
                      <span className="card-sub">작전 규칙 룰셋</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="card-icon-box" style={{ backgroundColor: 'var(--nolan-teal-bg)', color: 'var(--nolan-teal)' }}>
                      <Activity size={20} />
                    </div>
                    <div className="card-info">
                      <span className="card-num" style={{ color: 'var(--nolan-teal)' }}>{activeNolanCount}</span>
                      <span className="card-label">활성 검증룰</span>
                      <span className="card-sub">S:44 R:25 O:46</span>
                    </div>
                  </div>
                </section>

                {/* 2-Column Chart Grid */}
                <div className="bottom-charts-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
                  {/* Left Chart: Concept Distribution Bar Chart */}
                  <div className="chart-card" style={{ padding: '16px', backgroundColor: 'white', borderRadius: '12px' }}>
                    <div className="chart-title" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--navy-medium)', marginBottom: '12px' }}>
                      📈 군사 지식 개념사전 분포 통계 (Concept Taxonomy)
                    </div>
                    <div style={{ height: '240px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={conceptDistributionData} margin={{ left: -10, right: 10, top: 10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis dataKey="name" fontSize={9} tickLine={false} axisLine={false} />
                          <YAxis fontSize={10} tickLine={false} axisLine={false} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#3b82f6" barSize={25} radius={[4, 4, 0, 0]} name="개체 노드 수" />
                        </RechartsBarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Right Chart: Relation Dictionary Categories */}
                  <div className="chart-card" style={{ padding: '16px', backgroundColor: 'white', borderRadius: '12px' }}>
                    <div className="chart-title" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--navy-medium)', marginBottom: '12px' }}>
                      🔗 군사 온톨로지 전술 관계 사전 범주 (Relation Distribution)
                    </div>
                    <div style={{ height: '240px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={relationDistributionData} layout="vertical" margin={{ left: 5, right: 10, top: 10, bottom: 5 }}>
                          <XAxis type="number" fontSize={10} hide />
                          <YAxis dataKey="name" type="category" fontSize={9} width={120} tickLine={false} axisLine={false} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#7c3aed" barSize={14} radius={[0, 4, 4, 0]} name="관계 엣지 수" />
                        </RechartsBarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Triple Composition Card & Live Node Log */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '16px' }}>
                  {/* Left: Triple Pie Data representation using Radar Chart */}
                  <div className="chart-card" style={{ padding: '16px', backgroundColor: 'white', borderRadius: '12px', display: 'flex', flexDirection: 'column' }}>
                    <div className="chart-title" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--navy-medium)', marginBottom: '12px' }}>
                      🧩 지식 트리플(S-R-O) 인덱스 분류 통계
                    </div>
                    <div style={{ flex: 1, minHeight: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={triplePieData}>
                          <PolarGrid stroke="#cbd5e1" />
                          <PolarAngleAxis dataKey="name" fontSize={10} tick={{ fill: '#475569', fontWeight: 'bold' }} />
                          <PolarRadiusAxis angle={30} domain={[0, 50]} fontSize={8} tick={{ fill: '#94a3b8' }} />
                          <Radar name="트리플 매핑" dataKey="value" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.35} strokeWidth={2} />
                          <Tooltip />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Right: Live Ontology Knowledge Graph Node Feed */}
                  <div className="table-card" style={{ margin: 0, padding: '16px', backgroundColor: 'white', borderRadius: '12px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--navy-medium)' }}>📡 실시간 군사 지식 그래프(Knowledge Graph) 연동 로그</span>
                      <span className="live-badge" style={{ backgroundColor: '#ecfdf5', color: '#059669', fontSize: '9px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }}></span> LIVE
                      </span>
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', maxHeight: '180px', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
                      <div style={{ backgroundColor: '#f8fafc', padding: '8px 10px', borderRadius: '6px', borderLeft: '3px solid #3b82f6' }}>
                        <div style={{ fontWeight: 'bold', color: '#1e293b' }}>[추가] 개념 노드 매핑 완료</div>
                        <div style={{ color: '#64748b', marginTop: '2px' }}>주어(Subject): 공병 부교가설중대 ➔ 관계(Relation): 배속(Agency) ➔ 목적어(Object): 하천 장애구역 통과 지원</div>
                      </div>
                      <div style={{ backgroundColor: '#f8fafc', padding: '8px 10px', borderRadius: '6px', borderLeft: '3px solid #7c3aed' }}>
                        <div style={{ fontWeight: 'bold', color: '#1e293b' }}>[검증] 전술 교리 매칭 성공 (전술룰 #42)</div>
                        <div style={{ color: '#64748b', marginTop: '2px' }}>임진강 장애물 지점 도섭 시 기계화보병사단 전차부대 이동 속도 30km/h 이하 조건 부합</div>
                      </div>
                      <div style={{ backgroundColor: '#f8fafc', padding: '8px 10px', borderRadius: '6px', borderLeft: '3px solid #f59e0b' }}>
                        <div style={{ fontWeight: 'bold', color: '#1e293b' }}>[학습] Golden-COA 최적 경로 가중치 분배</div>
                        <div style={{ color: '#64748b', marginTop: '2px' }}>우측 간접우회 작전축 기동 경로 시간 대비 피해 최소 가중치(0.92) 그래프 갱신 반영 완료</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* 1. INSTRUCTOR DASHBOARD TAB */}
            {activeTab === 'instructorDash' && (
              <>
                {/* Concept inventory status card */}
                <div className="status-card">
                  <div className="status-header">
                    <span>👨‍🏫 전 학급 전술 훈련 이수 상태 통계 — 현재 소수 인원의 교리 모순 취약점이 누적 모니터링되고 있습니다.</span>
                    <span style={{ color: '#2563eb', fontWeight: 'bold' }}>학급 훈련 정상 수료율: 94.2%</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: '94.2%', backgroundColor: '#2563eb' }}></div>
                  </div>
                </div>

                {/* Interactive Trainee 통제 테이블 */}
                <div className="table-card" style={{ margin: 0, marginBottom: '16px' }}>
                  <div className="table-header-title">👨‍💻 제1보병사단 전술훈련 대대 피교육생 통제 목록 (행 클릭 시 프로필 즉시 연계)</div>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>피교육생 계급/성명</th>
                        <th>배속 보직</th>
                        <th>파싱 군사 개념</th>
                        <th>매핑 전술 관계</th>
                        <th>검증 성공 룰</th>
                        <th>최근 훈련 점수</th>
                        <th>종합 판정</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.values(studentsData).map((student) => {
                        const isSelected = selectedStudentId === student.id;
                        const latestScore = student.growthData[student.growthData.length - 1].score;
                        return (
                          <tr 
                            key={student.id} 
                            onClick={() => {
                              setSelectedStudentId(student.id);
                              setInstructorFeedback(student.summary || '');
                              triggerSuccess(`${student.name} 교육생의 실시간 전술 프로필이 로드되었습니다.`);
                            }}
                            style={{ 
                              cursor: 'pointer',
                              backgroundColor: isSelected ? '#f1f5f9' : 'transparent',
                              borderLeft: isSelected ? '4px solid #3b82f6' : '4px solid transparent',
                              transition: 'all 0.2s'
                            }}
                          >
                            <td style={{ fontWeight: 'bold', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '18px' }}>{student.avatar}</span>
                              <span>{student.name}</span>
                            </td>
                            <td>{student.role}</td>
                            <td>{conceptCount - (student.id === 'student1' ? 0 : student.id === 'student2' ? 5 : 8)}개</td>
                            <td>{relationCount - (student.id === 'student1' ? 0 : student.id === 'student2' ? 2 : 4)}개</td>
                            <td>{activeNolanCount - (student.id === 'student1' ? 0 : student.id === 'student2' ? 3 : 6)}개</td>
                            <td style={{ 
                              color: latestScore >= 90 ? '#16a34a' : latestScore >= 80 ? '#2563eb' : '#f59e0b', 
                              fontWeight: 'bold' 
                            }}>
                              {latestScore}점
                            </td>
                            <td>
                              <span style={{
                                padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 'bold',
                                backgroundColor: latestScore >= 95 ? '#ecfdf5' : latestScore >= 85 ? '#eff6ff' : '#fef3c7',
                                color: latestScore >= 95 ? '#059669' : latestScore >= 85 ? '#2563eb' : '#d97706'
                              }}>
                                {latestScore >= 95 ? '우수 (S)' : latestScore >= 85 ? '양호 (A)' : '보완 (B)'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Split Grid: Left (Trainee Deep-Dive) / Right (Class Analytics Charts) */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
                  
                  {/* Left Column: Trainee Deep-Dive Card */}
                  <div className="dashboard-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '28px' }}>
                          {selectedStudentId === 'student1' ? '🎖️' : selectedStudentId === 'student2' ? '⭐' : '⚙️'}
                        </span>
                        <div>
                          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', display: 'block' }}>
                            {selectedStudentId === 'student1' ? '소위 김철수' : selectedStudentId === 'student2' ? '중위 이영희' : '대위 박민수'}
                          </span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>
                            {selectedStudentId === 'student1' ? '기갑대대 1소대장' : selectedStudentId === 'student2' ? '포병대대 관측장교' : '전투공병대대 작전장교'}
                          </span>
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', backgroundColor: '#ecfdf5', color: '#047857', padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold' }}>
                        ACTIVE PROFILE
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '14px', flex: 1, minHeight: '260px' }}>
                      {/* Radar Chart Component */}
                      <div style={{ minHeight: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={getStudentRadarData(selectedStudentId)}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="subject" fontSize={9} tick={{ fill: '#475569', fontWeight: 'bold' }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} fontSize={8} tick={{ fill: '#94a3b8' }} />
                            <Radar name="교육생 역량" dataKey="A" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.35} strokeWidth={2} />
                            <Radar name="교리 권장선" dataKey="B" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={1} />
                            <Tooltip />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Summary and Comment Input */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ backgroundColor: '#f8fafc', padding: '10px 12px', borderRadius: '8px', fontSize: '11.5px', color: '#334155', lineHeight: '1.4', border: '1px solid #e2e8f0', minHeight: '100px' }}>
                          <strong>💡 다차원 전술 성향 브리핑:</strong>
                          <p style={{ margin: '4px 0 0 0', color: '#475569' }}>
                            {selectedStudentId === 'student1' && '소대 기갑 전술 기동 속도 조절 능력 및 포병 연계 지원 제어 정합성 우수. 단, 하천 범람 상황 발생 시의 선제적 부교 가설 가용한 전투공병대대 협조 배속 프로세스 숙지 필요.'}
                            {selectedStudentId === 'student2' && '포병 화력 운용 및 연막 차폐 사격 가교 통제 계획 대단히 우수함. 단, 도시 지역 기동 시 민간 부수 피해 방지 교리를 소홀히 다루는 경향 감지.'}
                            {selectedStudentId === 'student3' && '장애물 극복 및 부교 전술 가설 전문가로서 야전 제대 지휘 정합성이 국방 전술 교과서 수준으로 정밀함. 군수 보급과 화력 배율 연계만 보완 시 차기 지휘관 자질 충분.'}
                          </p>
                        </div>

                        {/* Interactive Instructor Comments Box */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#475569' }}>✍️ 교관 전술 피드백 및 명령 하달</span>
                          <textarea 
                            value={instructorFeedback}
                            onChange={(e) => setInstructorFeedback(e.target.value)}
                            placeholder="이 교육생의 차수별 전술 결점을 교정할 맞춤 지도나 평가 피드백을 입력하십시오..."
                            style={{
                              flex: 1, minHeight: '75px', borderRadius: '8px', border: '1px solid #cbd5e1',
                              padding: '8px', fontSize: '11px', fontFamily: 'inherit', resize: 'none',
                              outline: 'none', transition: 'border-color 0.2s'
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                          />
                          <button 
                            className="btn-approve-loop" 
                            style={{ padding: '6px 12px', alignSelf: 'flex-end', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                            onClick={() => triggerSuccess(`${selectedStudentId === 'student1' ? '김철수 소위' : selectedStudentId === 'student2' ? '이영희 중위' : '박민수 대위'} 교육생에게 전술 교정 피드백 수신 전파가 완료되었습니다.`)}
                          >
                            <Send size={12} />
                            <span>전술 명령 하달</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Class Analytics Charts */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    
                    {/* Top Right: Class average and min/max growth */}
                    <div className="chart-card" style={{ padding: '16px', backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', flex: 1 }}>
                      <div className="chart-title" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--navy-medium)', marginBottom: '12px' }}>
                        📈 훈련 회차별 학급 평균 성적 분포 추이 (최고 / 평균 / 최저)
                      </div>
                      <div style={{ height: '140px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={instructorClassAvgData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                            <defs>
                              <linearGradient id="avgColor" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="round" fontSize={9} tickLine={false} axisLine={false} />
                            <YAxis domain={[40, 100]} fontSize={9} tickLine={false} axisLine={false} />
                            <Tooltip />
                            <Area type="monotone" dataKey="avg" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#avgColor)" name="학급 평균" />
                            <Line type="monotone" dataKey="max" stroke="#2563eb" strokeWidth={1} name="학급 최고" />
                            <Line type="monotone" dataKey="min" stroke="#ef4444" strokeWidth={1} strokeDasharray="3 3" name="학급 최저" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Bottom Right: Frequently violated military doctrine checks */}
                    <div className="chart-card" style={{ padding: '16px', backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', flex: 1 }}>
                      <div className="chart-title" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--navy-medium)', marginBottom: '12px' }}>
                        ⚠ 전술 훈련 빈번 검출 교리 오순/위배 통계
                      </div>
                      <div style={{ height: '140px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsBarChart data={instructorViolationStats} layout="vertical" margin={{ left: 5, right: 10, top: 0, bottom: 5 }}>
                            <XAxis type="number" fontSize={9} hide />
                            <YAxis dataKey="name" type="category" fontSize={9} width={90} tickLine={false} axisLine={false} />
                            <Tooltip />
                            <Bar dataKey="qty" fill="#f59e0b" barSize={12} radius={[0, 4, 4, 0]} name="위배 건수" />
                          </RechartsBarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Bottom Row Card: AI Advisor & METT-TC Real-time Class Success Predictor */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '16px', marginTop: '4px' }}>
                  
                  {/* Left: AI Prescription Panel */}
                  <div className="dashboard-card" style={{ padding: '16px', backgroundColor: '#faf5ff', borderRadius: '12px', border: '1px dashed #c084fc', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #e9d5ff', paddingBottom: '8px' }}>
                      <Zap size={16} style={{ color: '#7c3aed' }} />
                      <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#581c87' }}>🧠 AI 종합 교리 진단 및 맞춤형 교수 처방전</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#5b21b6', lineHeight: '1.4' }}>
                      <span style={{ fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>🔴 핵심 결함 감지: 장애정복 야전교범 제5장 가교 가설 절차 위배 빈번</span>
                      학급 교육생들의 40% 이상이 임진강 도섭 축선 기획 시 기갑소대를 우선 진출 시키고 전투공병대대 교량 세력 배속을 누락하여 하천 작전에 차단당하는 전술적 모순 상태에 빠집니다.
                      <div style={{ marginTop: '8px', padding: '8px', backgroundColor: 'white', borderRadius: '6px', borderLeft: '3px solid #7c3aed' }}>
                        <strong>교관 교수 지침 권고:</strong> 다음 6회차 시나리오 구성 시 기상 조건에 '폭우'를 인입시켜 강수 범람 수심을 강제 팽창시키고, 공병 교량 부교 자산을 아군 자산에 100% 영구 맵핑하여 가교 전술을 의무 수립토록 설정하십시오.
                      </div>
                    </div>
                  </div>

                  {/* Right: Dynamic METT-TC Predictor */}
                  <div className="dashboard-card" style={{ padding: '16px', backgroundColor: '#fcfcfc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Compass size={16} style={{ color: '#0f766e' }} />
                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#0f172a' }}>⚙️ METT-TC 시나리오 변동에 따른 학급 예상 합치 통과율 예측 시뮬레이터</span>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#0d9488' }}>교관 제어 모드</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '16px', flex: 1 }}>
                      {/* Sliders */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {/* Slider 1: Enemy Threat */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', fontWeight: 'bold', color: '#475569' }}>
                            <span>적 포병 위협 강도 (Enemy Threat)</span>
                            <span>{instructorMettTc.enemy}%</span>
                          </div>
                          <input 
                            type="range" min="10" max="100" value={instructorMettTc.enemy}
                            onChange={(e) => setInstructorMettTc({ ...instructorMettTc, enemy: parseInt(e.target.value) })}
                            style={{ width: '100%', height: '4px', accentColor: '#ef4444' }}
                          />
                        </div>
                        
                        {/* Slider 2: Terrain Constraints */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', fontWeight: 'bold', color: '#475569' }}>
                            <span>지형 장애 저항성 (Terrain Constraints)</span>
                            <span>{instructorMettTc.terrain}%</span>
                          </div>
                          <input 
                            type="range" min="10" max="100" value={instructorMettTc.terrain}
                            onChange={(e) => setInstructorMettTc({ ...instructorMettTc, terrain: parseInt(e.target.value) })}
                            style={{ width: '100%', height: '4px', accentColor: '#f59e0b' }}
                          />
                        </div>

                        {/* Slider 3: Friendly Forces */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', fontWeight: 'bold', color: '#475569' }}>
                            <span>아군 가용 자산비 (Forces Ratio)</span>
                            <span>{instructorMettTc.forces}%</span>
                          </div>
                          <input 
                            type="range" min="10" max="100" value={instructorMettTc.forces}
                            onChange={(e) => setInstructorMettTc({ ...instructorMettTc, forces: parseInt(e.target.value) })}
                            style={{ width: '100%', height: '4px', accentColor: '#10b981' }}
                          />
                        </div>
                      </div>

                      {/* Display Meter */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0fdfa', borderRadius: '8px', padding: '10px', border: '1px solid #ccfbf1', textAlign: 'center' }}>
                        <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>학급 예상 통과율</span>
                        <span style={{ 
                          fontSize: '32px', fontWeight: 'bold', 
                          color: (Math.max(10, Math.min(100, Math.round(100 - (instructorMettTc.enemy * 0.25) - (instructorMettTc.terrain * 0.2) + (instructorMettTc.forces * 0.25)))) >= 80) ? '#0d9488' : '#d97706',
                          margin: '2px 0',
                          animation: 'pulse 1.5s infinite'
                        }}>
                          {Math.max(10, Math.min(100, Math.round(100 - (instructorMettTc.enemy * 0.25) - (instructorMettTc.terrain * 0.2) + (instructorMettTc.forces * 0.25))))}%
                        </span>
                        <span style={{ fontSize: '9px', color: '#0d9488', lineHeight: '1.2' }}>
                          {Math.max(10, Math.min(100, Math.round(100 - (instructorMettTc.enemy * 0.25) - (instructorMettTc.terrain * 0.2) + (instructorMettTc.forces * 0.25)))) >= 85 
                            ? '✅ 새로운 위협 환경에서도 대다수 교육생들의 교리 우회가 무난할 것으로 예상됩니다.'
                            : '⚠️ 적 위협 대비 아군 자산 제약으로 약 반수의 전술 방책 모순 탈락이 예측됩니다.'}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </>
            )}

            {/* 1.2 LEARNER PERSONAL DASHBOARD TAB */}
            {activeTab === 'learnerDash' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Personal Profile Badge */}
                <div style={{
                  backgroundColor: '#0f172a', color: 'white', padding: '16px 20px', borderRadius: '12px',
                  display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 4px 15px rgba(15, 23, 42, 0.15)'
                }}>
                  <div style={{ fontSize: '32px', backgroundColor: '#1e293b', width: '55px', height: '55px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    🎖️
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 'bold' }}>소위 김철수 (기갑대대 소대장)</span>
                      <span style={{ backgroundColor: '#2563eb', fontSize: '9px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px' }}>기수: 정예 초임장교 #11기</span>
                    </div>
                    <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0', lineHeight: '1.4' }}>
                      소대 기갑 전술 기동 속도 조절 능력 및 포병 연계 지원 제어 정합성 우수. 단, 하천 범람 상황 발생 시의 선제적 부교 가설 가용한 전투공병대대 협조 배속 프로세스 숙지 필요.
                    </p>
                  </div>
                </div>

                {/* 3-Column Wide Student Private Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                  
                  {/* Column 1: Personal Learning History */}
                  <div className="dashboard-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', height: '460px', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                      <BookOpen size={15} style={{ color: '#2563eb' }} />
                      <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--navy-medium)' }}>
                        나의 개인 전술 훈련 역사 학습이력 (과거 평가 히스토리)
                      </span>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontWeight: 'bold' }}>
                            <th style={{ padding: '6px 4px' }}>훈련일자</th>
                            <th style={{ padding: '6px 4px' }}>작전 훈련명</th>
                            <th style={{ padding: '6px 4px' }}>작전 등급</th>
                            <th style={{ padding: '6px 4px', textAlign: 'right' }}>내 성적</th>
                          </tr>
                        </thead>
                        <tbody>
                          {studentsData.student1.history.map((row, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: '8px 4px', color: '#64748b' }}>{row.date}</td>
                              <td style={{ padding: '8px 4px', fontWeight: 'bold', color: '#1e293b' }}>
                                <div>{row.name}</div>
                                <div style={{ fontSize: '9px', color: '#94a3b8', fontWeight: 'normal' }}>{row.coa}</div>
                              </td>
                              <td style={{ padding: '8px 4px' }}>
                                <span style={{
                                  padding: '2px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 'bold',
                                  backgroundColor: row.grade.startsWith('S') ? '#ecfdf5' : '#eff6ff',
                                  color: row.grade.startsWith('S') ? '#059669' : '#2563eb'
                                }}>
                                  {row.grade}
                                </span>
                              </td>
                              <td style={{ padding: '8px 4px', textAlign: 'right', fontWeight: 'bold', color: '#0f172a' }}>{row.score}점</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div style={{ backgroundColor: '#f0fdf4', padding: '10px', borderRadius: '8px', borderLeft: '3px solid #16a34a', fontSize: '10.5px', color: '#14532d', lineHeight: '1.4' }}>
                      <strong>교관 최종 장평 지도:</strong> 주공 기동속도가 훈련 1회차 대비 정교하게 안정화되었습니다. 장애 정복교범을 완전히 숙독해 부교지원 연동을 생활화하십시오.
                    </div>
                  </div>

                  {/* Column 2: Personal Line Area Chart (Dedicated Card) */}
                  <div className="dashboard-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', height: '460px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                      <Activity size={15} style={{ color: '#059669' }} />
                      <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--navy-medium)' }}>
                        나의 훈련 회차별 전술 점수 성장 궤적
                      </span>
                    </div>

                    <div style={{ flex: 1, padding: '10px 0 0 0' }}>
                      <ResponsiveContainer width="100%" height="95%">
                        <AreaChart data={studentsData.student1.growthData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id="learnerScoreColor" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="round" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis domain={[40, 100]} fontSize={10} tickLine={false} axisLine={false} />
                          <Tooltip />
                          <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#learnerScoreColor)" name="내 성적" />
                          <Line type="monotone" dataKey="classAvg" stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 4" name="학급 평균선" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    <div style={{ backgroundColor: '#ecfdf5', padding: '10px', borderRadius: '8px', fontSize: '10.5px', color: '#065f46', lineHeight: '1.4' }}>
                      <strong>📊 성장 분석 통계:</strong> 1회차 대비 점수가 <strong>+{studentsData.student1.growthData[4].score - studentsData.student1.growthData[0].score}점</strong> 급상승하여 정예화 궤도에 선입되었습니다.
                    </div>
                  </div>

                  {/* Column 3: Multi-Dimensional Tactical Radar (Dedicated Card - Giant View) */}
                  <div className="dashboard-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', height: '460px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                      <Zap size={15} style={{ color: '#7c3aed' }} />
                      <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--navy-medium)' }}>
                        금일 평가 다차원 전술 역량 레이더
                      </span>
                    </div>

                    <div style={{ flex: 1, padding: '10px 0', minHeight: '260px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="82%" data={radarData}>
                          <PolarGrid stroke="#cbd5e1" />
                          <PolarAngleAxis dataKey="subject" fontSize={10} tick={{ fill: '#334155', fontWeight: 'bold' }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} fontSize={8} tick={{ fill: '#64748b' }} />
                          <Radar name="내 역량" dataKey="A" stroke="#dc2626" fill="#ef4444" fillOpacity={0.35} strokeWidth={2} />
                          <Radar name="AI 추천" dataKey="B" stroke="#16a34a" fill="#10b981" fillOpacity={0.15} strokeWidth={1.5} />
                          <Tooltip />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>

                    <div style={{ backgroundColor: '#faf5ff', padding: '10px', borderRadius: '8px', fontSize: '10.5px', color: '#581c87', lineHeight: '1.4' }}>
                      <strong>💡 취약 보완 지표:</strong> AI 추천 궤적 대비 <strong>화력 운용력 및 군수보급 협조</strong> 부문이 다소 보완을 요구합니다.
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 2. [P1] DATA INGESTION TAB */}
            {activeTab === 'ingest' && (
              <div className="ingest-grid">
                <div className="dashboard-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 className="upload-title">신규 야전군사자료 지식화 파일 등록</h3>
                  <div className="upload-zone" onClick={() => triggerSuccess("컴퓨터의 문서를 선택하여 업로드할 수 있습니다.")}>
                    <UploadCloud size={48} className="upload-icon" />
                    <p className="upload-title">야전교범(PDF) 또는 야전기동훈련 로그(JSON) 드래그 앤 드롭</p>
                    <p className="upload-desc">형태소 파싱 엔진이 자동으로 전술 개체를 식별하고 트리플 관계 지식을 추출합니다.</p>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 'bold' }}>
                      <span>온톨로지 형태소 파싱 진척률</span>
                      <span>{ingestProgress}%</span>
                    </div>
                    <div className="progress-bar-bg" style={{ height: '10px' }}>
                      <div className="progress-bar-fill" style={{ width: `${ingestProgress}%`, background: 'linear-gradient(90deg, #7c3aed, #3b82f6)' }}></div>
                    </div>
                  </div>

                  <button 
                    className="btn-ingest" 
                    onClick={handleStartIngest}
                    disabled={isIngesting}
                  >
                    {isIngesting ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
                    <span>{isIngesting ? "지식 파싱 및 온톨로지 생성 중..." : "온톨로지 추출 시작"}</span>
                  </button>
                </div>

                <div className="parsing-status-box">
                  <h3 className="upload-title" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FolderCheck size={18} style={{ color: '#16a34a' }} />
                    <span>현재 파싱 처리 완료 전술파일 목록</span>
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {uploadedFiles.map((file, i) => (
                      <div key={i} className="file-item">
                        <div className="file-name-box">
                          <BookOpen size={14} style={{ color: 'var(--concept-blue)' }} />
                          <span>{file}</span>
                        </div>
                        <span className="badge-extract">추출 성공 (Entity: 28개)</span>
                      </div>
                    ))}
                    {ingestCompleted && (
                      <div className="file-item" style={{ animation: 'fadeIn 0.5s ease' }}>
                        <div className="file-name-box">
                          <BookOpen size={14} style={{ color: '#ec4899' }} />
                          <span style={{ fontWeight: 'bold', color: '#7c3aed' }}>[신규] 사단포병사거리교범_발췌본.pdf</span>
                        </div>
                        <span className="badge-extract" style={{ backgroundColor: 'var(--relation-purple-bg)', color: 'var(--relation-purple)' }}>
                          방금 파싱 완료 (노드 +3 매핑)
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 3. [P2] SCENARIO CONTROL TAB */}
            {activeTab === 'metttc' && (
              <div className="metttc-grid">
                <div className="slider-group">
                  <h3 className="upload-title" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Compass size={18} style={{ color: 'var(--navy-medium)' }} />
                    <span>훈련 임무변수 및 시나리오 통제실</span>
                  </h3>
                  
                  {/* Weather selector segment */}
                  <div style={{ backgroundColor: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--navy-medium)' }}>기상 조건 선택 (AI 적 예상도 연동)</span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                      <button 
                        onClick={() => setWeather('sunny')}
                        style={{
                          padding: '6px 4px', fontSize: '11px', fontWeight: 'bold', borderRadius: '6px', border: '1px solid',
                          borderColor: weather === 'sunny' ? '#3b82f6' : '#cbd5e1',
                          backgroundColor: weather === 'sunny' ? '#eff6ff' : 'white',
                          color: weather === 'sunny' ? '#1d4ed8' : '#475569',
                          cursor: 'pointer', transition: 'all 0.2s'
                        }}
                      >
                        ☀️ 맑음
                      </button>
                      <button 
                        onClick={() => setWeather('rain')}
                        style={{
                          padding: '6px 4px', fontSize: '11px', fontWeight: 'bold', borderRadius: '6px', border: '1px solid',
                          borderColor: weather === 'rain' ? '#0284c7' : '#cbd5e1',
                          backgroundColor: weather === 'rain' ? '#f0f9ff' : 'white',
                          color: weather === 'rain' ? '#0369a1' : '#475569',
                          cursor: 'pointer', transition: 'all 0.2s'
                        }}
                      >
                        🌧️ 폭우
                      </button>
                      <button 
                        onClick={() => setWeather('fog')}
                        style={{
                          padding: '6px 4px', fontSize: '11px', fontWeight: 'bold', borderRadius: '6px', border: '1px solid',
                          borderColor: weather === 'fog' ? '#0d9488' : '#cbd5e1',
                          backgroundColor: weather === 'fog' ? '#f0fdfa' : 'white',
                          color: weather === 'fog' ? '#0f766e' : '#475569',
                          cursor: 'pointer', transition: 'all 0.2s'
                        }}
                      >
                        🌫️ 안개
                      </button>
                      <button 
                        onClick={() => setWeather('night')}
                        style={{
                          padding: '6px 4px', fontSize: '11px', fontWeight: 'bold', borderRadius: '6px', border: '1px solid',
                          borderColor: weather === 'night' ? '#1e1b4b' : '#cbd5e1',
                          backgroundColor: weather === 'night' ? '#faf5ff' : 'white',
                          color: weather === 'night' ? '#4c1d95' : '#475569',
                          cursor: 'pointer', transition: 'all 0.2s'
                        }}
                      >
                        🌙 야간
                      </button>
                    </div>
                  </div>

                  {/* Evacuation Switch Segment */}
                  <div style={{ backgroundColor: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--navy-medium)', display: 'block' }}>민간인 강제 소개(대피) 통제</span>
                      <span style={{ fontSize: '10.5px', color: '#64748b' }}>발령 시 도심지 기동 규칙 모순이 무효화됩니다.</span>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '40px', height: '22px' }}>
                      <input 
                        type="checkbox" 
                        checked={civilianEvac} 
                        onChange={(e) => setCivilianEvac(e.target.checked)}
                        style={{ opacity: 0, width: 0, height: 0 }} 
                      />
                      <span style={{
                        position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: civilianEvac ? '#16a34a' : '#cbd5e1',
                        transition: '0.3s', borderRadius: '34px'
                      }}>
                        <span style={{
                          position: 'absolute', content: '""', height: '16px', width: '16px', left: civilianEvac ? '21px' : '3px', bottom: '3px',
                          backgroundColor: 'white', transition: '0.3s', borderRadius: '50%'
                        }} />
                      </span>
                    </label>
                  </div>

                  <div className="slider-item">
                    <div className="slider-label-row">
                      <span>M (임무 목적 - 종심 돌파 거리)</span>
                      <span>{mettTc.mission} km</span>
                    </div>
                    <input 
                      type="range" className="custom-slider" min="10" max="100" 
                      value={mettTc.mission} 
                      onChange={(e) => setMettTc({ ...mettTc, mission: parseInt(e.target.value) })}
                    />
                    <span className="slider-label-desc">작전 종심 거리가 깊어질수록 부대의 유류 및 탄약 등 군수 보급 한계선 위배 룰이 엄격해집니다.</span>
                  </div>

                  <div className="slider-item">
                    <div className="slider-label-row">
                      <span>E (적 위협 강도 - 대포병 위협군)</span>
                      <span>{mettTc.enemy} %</span>
                    </div>
                    <input 
                      type="range" className="custom-slider" min="10" max="100" 
                      value={mettTc.enemy} 
                      onChange={(e) => setMettTc({ ...mettTc, enemy: parseInt(e.target.value) })}
                    />
                    <span className="slider-label-desc">적의 포병 자산 및 야전 요새 위협이 커지면 화력 지원 사거리 이탈 방책은 즉각 기각됩니다.</span>
                  </div>

                  <div className="slider-item">
                    <div className="slider-label-row">
                      <span>T (지형 장애 제약 - 하천 폭/늪지율)</span>
                      <span>{mettTc.terrain} %</span>
                    </div>
                    <input 
                      type="range" className="custom-slider" min="10" max="100" 
                      value={mettTc.terrain} 
                      onChange={(e) => setMettTc({ ...mettTc, terrain: parseInt(e.target.value) })}
                    />
                    <span className="slider-label-desc">하천 폭이 넓어질수록 기계화 대대의 단독 하천 기동은 불가해지며 부교 수립이 요구됩니다.</span>
                  </div>

                  <div className="slider-item">
                    <div className="slider-label-row">
                      <span>T (가용 아군 부대 수준 - 기갑/포병 배속)</span>
                      <span>{mettTc.forces} %</span>
                    </div>
                    <input 
                      type="range" className="custom-slider" min="20" max="100" 
                      value={mettTc.forces} 
                      onChange={(e) => setMettTc({ ...mettTc, forces: parseInt(e.target.value) })}
                    />
                    <span className="slider-label-desc">아군 가용 화력 자산 수준에 맞춰 전술 룰 엔진이 기동 부대의 돌파 속도를 예측 가중치 적용합니다.</span>
                  </div>

                  <div className="slider-item">
                    <div className="slider-label-row">
                      <span>C (가용 작전 시간 제한)</span>
                      <span>{mettTc.time} 시간</span>
                    </div>
                    <input 
                      type="range" className="custom-slider" min="12" max="72" 
                      value={mettTc.time} 
                      onChange={(e) => setMettTc({ ...mettTc, time: parseInt(e.target.value) })}
                    />
                    <span className="slider-label-desc">제한시간 부족 시 우회 기동 전술 룰은 탈락하며 종심 정면 강습 돌파 룰이 활성화됩니다.</span>
                  </div>

                  {/* AI Scenario Generation Trigger Button */}
                  <button
                    onClick={handleGenerateScenario}
                    disabled={isGeneratingScenario}
                    style={{
                      marginTop: '12px',
                      background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
                      color: 'white',
                      border: 'none',
                      padding: '12px 20px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.25)',
                      transition: 'all 0.2s ease',
                      width: '100%'
                    }}
                  >
                    {isGeneratingScenario ? <Loader2 className="animate-spin" size={16} /> : <Compass size={16} />}
                    <span>{isGeneratingScenario ? "AI RAG 전술 시나리오 설계 엔진 구동 중..." : "⚡ AI 훈련 시나리오 동적 생성 (RAG)"}</span>
                  </button>

                  {/* Generated Scenario Render */}
                  {generatedScenario && (
                    <div className="fade-in" style={{
                      marginTop: '14px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      animation: 'fadeIn 0.5s ease',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--navy-medium)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          📄 작전지시서 (AI OPORD)
                        </span>
                        <span style={{ fontSize: '9.5px', backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                          지식 온톨로지 연동 완료
                        </span>
                      </div>

                      <h4 style={{ fontSize: '12.5px', margin: 0, fontWeight: 'bold', color: '#1e293b' }}>
                        {generatedScenario.title}
                      </h4>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11.5px', color: '#475569', lineHeight: '1.4' }}>
                        <div>
                          <strong style={{ color: '#0f172a' }}>1. 상황 (Situation):</strong>
                          <p style={{ margin: '2px 0 0 0', paddingLeft: '8px' }}>{generatedScenario.situation}</p>
                        </div>
                        <div>
                          <strong style={{ color: '#0f172a' }}>2. 임무 (Mission):</strong>
                          <p style={{ margin: '2px 0 0 0', paddingLeft: '8px' }}>{generatedScenario.mission}</p>
                        </div>
                        <div>
                          <strong style={{ color: '#0f172a' }}>3. 수행 (Execution):</strong>
                          <p style={{ margin: '2px 0 0 0', paddingLeft: '8px' }}>{generatedScenario.execution}</p>
                        </div>
                        <div>
                          <strong style={{ color: '#0f172a' }}>4. 군수 (Service Support):</strong>
                          <p style={{ margin: '2px 0 0 0', paddingLeft: '8px' }}>{generatedScenario.logistic}</p>
                        </div>
                        <div>
                          <strong style={{ color: '#0f172a' }}>5. 지휘 및 통신 (Command & Signal):</strong>
                          <p style={{ margin: '2px 0 0 0', paddingLeft: '8px' }}>{generatedScenario.command}</p>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '10px', marginTop: '4px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--navy-medium)', display: 'block', marginBottom: '6px' }}>
                          🎯 실시간 교리 평가 검증 지표 (AI Checklist)
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {generatedScenario.checklists.map((chk, idx) => (
                            <div key={idx} style={{ fontSize: '10.5px', color: '#1e3a8a', backgroundColor: '#eff6ff', padding: '6px 10px', borderRadius: '6px', fontWeight: '500', border: '1px solid #dbeafe' }}>
                              {chk}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="preview-map-box">
                  <h3 className="upload-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Cpu style={{ color: 'var(--active-blue)' }} size={18} />
                    <span>AI 시나리오 모델링 적 작전 예상 분석도</span>
                  </h3>
                  
                  {/* Dynamic Weather-linked Miniature Map View */}
                  <div 
                    className="preview-map-canvas"
                    style={{
                      backgroundColor: '#0b0f19',
                      filter: 
                        weather === 'night' ? 'brightness(0.4) saturate(0.8)' : 
                        weather === 'fog' ? 'contrast(0.75) brightness(1.2) saturate(0.7)' : 
                        'none',
                      transition: 'all 0.5s ease'
                    }}
                  >
                    {/* Rain overlay effect */}
                    {weather === 'rain' && (
                      <div style={{
                        position: 'absolute', inset: 0, pointerEvents: 'none',
                        background: 'linear-gradient(rgba(59, 130, 246, 0.08) 50%, rgba(30, 41, 59, 0.1) 100%)',
                        animation: 'pulse 1.5s infinite',
                        zIndex: 2
                      }}></div>
                    )}

                    {/* Fog mist overlay */}
                    {weather === 'fog' && (
                      <div style={{
                        position: 'absolute', inset: 0, pointerEvents: 'none',
                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(1px)',
                        zIndex: 2
                      }}></div>
                    )}

                    <div className="tactical-map-grid"></div>

                    {/* SVG Tactical Contour & Radar overlays */}
                    <svg 
                      style={{ 
                        position: 'absolute', 
                        inset: 0, 
                        width: '100%', 
                        height: '100%', 
                        pointerEvents: 'none',
                        zIndex: 0 
                      }} 
                      viewBox="0 0 800 280"
                      preserveAspectRatio="none"
                    >
                      {/* Mountain contours (North/East area) */}
                      <path d="M 500,0 C 550,40 600,20 650,50 C 700,80 750,50 800,90" fill="none" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" strokeDasharray="3 3" />
                      <path d="M 530,0 C 580,50 630,30 680,65 C 730,100 780,70 800,110" fill="none" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="1" />
                      <path d="M 560,0 C 610,60 660,40 710,80 C 760,120 790,90 800,130" fill="none" stroke="rgba(59, 130, 246, 0.07)" strokeWidth="1" />
                      
                      {/* Mountain contours (West/South area) */}
                      <path d="M 0,180 C 80,190 120,230 180,210 C 240,190 280,260 350,280" fill="none" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" strokeDasharray="3 3" />
                      <path d="M 0,200 C 70,210 100,250 160,230 C 220,210 250,280 300,280" fill="none" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="1" />
                      <path d="M 0,220 C 60,230 80,270 140,250 C 200,230 220,280 250,280" fill="none" stroke="rgba(59, 130, 246, 0.07)" strokeWidth="1" />

                      {/* Tactical Grid Polar Coordinate Circles (Radar HUD effect) */}
                      <circle cx="400" cy="140" r="80" fill="none" stroke="rgba(59, 130, 246, 0.18)" strokeWidth="1" strokeDasharray="4 4" />
                      <circle cx="400" cy="140" r="160" fill="none" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="1" />
                      <circle cx="400" cy="140" r="240" fill="none" stroke="rgba(59, 130, 246, 0.05)" strokeWidth="0.5" />
                      
                      {/* Tactical Axes */}
                      <line x1="400" y1="0" x2="400" y2="280" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="1" strokeDasharray="2 2" />
                      <line x1="0" y1="140" x2="800" y2="140" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="1" strokeDasharray="2 2" />
                      
                      {/* North Arrow Marker */}
                      <g transform="translate(30, 40)" opacity="0.4">
                        <line x1="0" y1="15" x2="0" y2="-15" stroke="#3b82f6" strokeWidth="1.5" />
                        <polygon points="0,-18 -5,-10 5,-10" fill="#3b82f6" />
                        <text x="-4" y="27" fill="#3b82f6" fontSize="10" fontWeight="bold" fontFamily="monospace">N</text>
                      </g>
                    </svg>

                    {/* Swelling river visual during Heavy Rain */}
                    <div style={{
                      position: 'absolute', top: '100px', left: '0', right: '0',
                      height: weather === 'rain' ? '35px' : '15px',
                      backgroundColor: weather === 'rain' ? 'rgba(2, 132, 199, 0.45)' : 'rgba(59, 130, 246, 0.2)',
                      borderTop: '1px dashed #0284c7', borderBottom: '1px dashed #0284c7',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '9px', fontWeight: 'bold', color: '#60a5fa',
                      transition: 'all 0.5s ease', zIndex: 1
                    }}>
                      {weather === 'rain' ? "🌧️ 임진강 하천 수위 2.2m 범람 위험선" : "임진강 전술 도섭선"}
                    </div>
                    
                    {/* Blue Forces (friendly) */}
                    <div className="tactical-node blue" style={{ bottom: '30px', left: '70px' }}>HQ</div>
                    <div className="tactical-node blue" style={{ bottom: '70px', left: '40px' }}>아-주</div>
                    <div className="tactical-node blue" style={{ bottom: '50px', left: '150px' }}>아-조</div>
                    
                    {/* Red Forces (enemy) */}
                    <div className="tactical-node red" style={{ top: '60px', right: '110px' }}>적-HQ</div>
                    <div className="tactical-node red" style={{ top: '110px', right: '80px' }}>적-A</div>
                    <div className="tactical-node red" style={{ top: '80px', right: '170px' }}>적-B</div>

                    {/* Dynamic arrows based on weather scenarios */}
                    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 3 }}>
                      <defs>
                        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 0 L 10 5 L 0 10 z" fill={weather === 'rain' ? '#0ea5e9' : weather === 'night' ? '#c084fc' : '#3b82f6'} />
                        </marker>
                      </defs>

                      {/* Rainy: Safety Wide Bypass Maneuver */}
                      {weather === 'rain' && (
                        <path 
                          d={`M 70 230 C 180 230, 230 180, 240 70`} 
                          fill="transparent" 
                          stroke="#0ea5e9" 
                          strokeWidth="4" 
                          strokeDasharray="4,4"
                          markerEnd="url(#arrow)" 
                          style={{ transition: 'all 0.5s ease' }}
                        />
                      )}

                      {/* Fog: Stealth Forest Bypass Route */}
                      {weather === 'fog' && (
                        <path 
                          d={`M 70 230 C 40 150, 110 90, 240 70`} 
                          fill="transparent" 
                          stroke="#0d9488" 
                          strokeWidth="4" 
                          strokeDasharray="2,4"
                          markerEnd="url(#arrow)" 
                          style={{ transition: 'all 0.5s ease' }}
                        />
                      )}

                      {/* Night: Deep Cover Strike Route */}
                      {weather === 'night' && (
                        <path 
                          d={`M 70 230 C 90 160, 140 100, 240 70`} 
                          fill="transparent" 
                          stroke="#a855f7" 
                          strokeWidth="4.5" 
                          strokeDasharray="10, 5"
                          markerEnd="url(#arrow)" 
                          style={{ transition: 'all 0.5s ease' }}
                        />
                      )}

                      {/* Sunny: Optimal Direct Maneuver */}
                      {weather === 'sunny' && (
                        <path 
                          d={`M 70 230 C ${80 + mettTc.mission} 180, ${150 - mettTc.terrain} 120, 240 70`} 
                          fill="transparent" 
                          stroke="#3b82f6" 
                          strokeWidth="3.5" 
                          strokeDasharray="6,4"
                          markerEnd="url(#arrow)" 
                          style={{ transition: 'all 0.5s ease' }}
                        />
                      )}
                    </svg>

                    <div style={{ position: 'absolute', top: '15px', left: '15px', color: 'rgba(255,255,255,0.7)', fontSize: '11px', fontWeight: 'bold', textShadow: '1px 1px 2px #000', zIndex: 4 }}>
                      KNOWLEARN 가상 작전 예측 맵 ({weather.toUpperCase()})
                    </div>
                  </div>

                  <div style={{ padding: '14px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', lineHeight: '1.5' }}>
                    <strong style={{ color: 'var(--navy-medium)', display: 'block', marginBottom: '4px' }}>[AI 기반 시나리오 적 작전 분석 및 명령 강평]</strong>
                    {aiBriefing}
                  </div>
                </div>
              </div>
            )}

            {/* 4. [P3] STUDENT COA DRAWING TAB */}
            {activeTab === 'studentCoa' && (
              <div className="student-grid" style={{ display: 'grid', gridTemplateColumns: '300px 1fr 340px', gap: '16px', width: '100%' }}>
                
                {/* COLUMN 1: Student COA Properties Panel */}
                <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', backgroundColor: 'white', borderRadius: '12px' }}>
                  <h3 className="upload-title" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px' }}>
                    <Layers size={16} style={{ color: 'var(--navy-medium)' }} />
                    <span>교육생 방책 세부 계획 및 속성</span>
                  </h3>

                  {/* COA Selection tabs */}
                  <div style={{ display: 'flex', gap: '4px', backgroundColor: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                    <button
                      onClick={() => {
                        setSelectedCoa('coa1');
                        setDrawProgress(0); // Reset drawing for new visual trigger
                        triggerSuccess("방책 1안(정면 강습) 공격축선이 선택되었습니다. 드로잉을 시작하십시오.");
                      }}
                      style={{
                        flex: 1, padding: '8px 4px', fontSize: '11.5px', fontWeight: 'bold', borderRadius: '6px', border: 'none',
                        backgroundColor: selectedCoa === 'coa1' ? 'white' : 'transparent',
                        color: selectedCoa === 'coa1' ? '#1d4ed8' : '#64748b',
                        boxShadow: selectedCoa === 'coa1' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                        cursor: 'pointer', transition: 'all 0.2s'
                      }}
                    >
                      💥 방책 1안 (정면돌파)
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCoa('coa2');
                        setDrawProgress(0); // Reset drawing for new visual trigger
                        triggerSuccess("방책 2안(우측 우회) 공격축선이 선택되었습니다. 드로잉을 시작하십시오.");
                      }}
                      style={{
                        flex: 1, padding: '8px 4px', fontSize: '11.5px', fontWeight: 'bold', borderRadius: '6px', border: 'none',
                        backgroundColor: selectedCoa === 'coa2' ? 'white' : 'transparent',
                        color: selectedCoa === 'coa2' ? '#1d4ed8' : '#64748b',
                        boxShadow: selectedCoa === 'coa2' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                        cursor: 'pointer', transition: 'all 0.2s'
                      }}
                    >
                      🛡️ 방책 2안 (우회포위)
                    </button>
                  </div>

                  {/* Attribute Inputs */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    
                    {/* Speed slider */}
                    <div className="slider-item" style={{ margin: 0 }}>
                      <div className="slider-label-row" style={{ fontSize: '11.5px' }}>
                        <span>기동 개시 목표 속도</span>
                        <span style={{ color: 'var(--active-blue)', fontWeight: 'bold' }}>{coaSpeed} km/h</span>
                      </div>
                      <input
                        type="range" className="custom-slider" min="15" max="60"
                        value={coaSpeed}
                        onChange={(e) => setCoaSpeed(parseInt(e.target.value))}
                      />
                      <span className="slider-label-desc" style={{ fontSize: '10px' }}>기동속도가 빠를수록 보급지원 연속성이 위협받을 수 있습니다.</span>
                    </div>

                    {/* Artillery rounds slider */}
                    <div className="slider-item" style={{ margin: 0 }}>
                      <div className="slider-label-row" style={{ fontSize: '11.5px' }}>
                        <span>배속 포병 화력 사격량</span>
                        <span style={{ color: 'var(--active-blue)', fontWeight: 'bold' }}>{coaArtilleryQty} 발</span>
                      </div>
                      <input
                        type="range" className="custom-slider" min="50" max="300"
                        value={coaArtilleryQty}
                        onChange={(e) => setCoaArtilleryQty(parseInt(e.target.value))}
                      />
                      <span className="slider-label-desc" style={{ fontSize: '10px' }}>목표 돌파 전 적 방어선을 억제하기 위한 화포 투사 탄약 수량입니다.</span>
                    </div>

                    {/* Engineer Bridge Switch */}
                    <div style={{ padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontSize: '11.5px', fontWeight: 'bold', color: 'var(--navy-medium)', display: 'block' }}>공병 부교 가설 조대 배속</span>
                        <span style={{ fontSize: '9px', color: '#64748b' }}>방책 1안 수립 시 도섭 모순을 무마합니다.</span>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '34px', height: '18px' }}>
                        <input
                          type="checkbox"
                          checked={coaEngineerAttached}
                          onChange={(e) => setCoaEngineerAttached(e.target.checked)}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                          backgroundColor: coaEngineerAttached ? '#2563eb' : '#cbd5e1',
                          transition: '0.3s', borderRadius: '34px'
                        }}>
                          <span style={{
                            position: 'absolute', content: '""', height: '12px', width: '12px', left: coaEngineerAttached ? '19px' : '3px', bottom: '3px',
                            backgroundColor: 'white', transition: '0.3s', borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Interactive Military symbol placement tools */}
                  <div style={{ marginTop: 'auto', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--navy-medium)', display: 'block', marginBottom: '8px' }}>
                      📍 군사 기호(부대 심볼) 지도 직접 배치
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', marginBottom: '6px' }}>
                      <button
                        onClick={() => {
                          setActiveSymbolType('mech');
                          triggerSuccess("기갑기보대대 기호를 선택했습니다. 지도를 클릭해 직접 마킹 배치하십시오.");
                        }}
                        style={{
                          padding: '6px 2px', fontSize: '10px', fontWeight: 'bold', borderRadius: '4px', border: '1px solid',
                          borderColor: activeSymbolType === 'mech' ? '#3b82f6' : '#e2e8f0',
                          backgroundColor: activeSymbolType === 'mech' ? '#eff6ff' : 'white',
                          color: activeSymbolType === 'mech' ? '#1d4ed8' : '#475569',
                          cursor: 'pointer'
                        }}
                      >
                        ⚔️ 기보대대
                      </button>
                      <button
                        onClick={() => {
                          setActiveSymbolType('armor');
                          triggerSuccess("전차대대 기호를 선택했습니다. 지도를 클릭해 직접 마킹 배치하십시오.");
                        }}
                        style={{
                          padding: '6px 2px', fontSize: '10px', fontWeight: 'bold', borderRadius: '4px', border: '1px solid',
                          borderColor: activeSymbolType === 'armor' ? '#3b82f6' : '#e2e8f0',
                          backgroundColor: activeSymbolType === 'armor' ? '#eff6ff' : 'white',
                          color: activeSymbolType === 'armor' ? '#1d4ed8' : '#475569',
                          cursor: 'pointer'
                        }}
                      >
                        🛡️ 전차대대
                      </button>
                      <button
                        onClick={() => {
                          setActiveSymbolType('eng');
                          triggerSuccess("공병소대 기호를 선택했습니다. 지도를 클릭해 직접 마킹 배치하십시오.");
                        }}
                        style={{
                          padding: '6px 2px', fontSize: '10px', fontWeight: 'bold', borderRadius: '4px', border: '1px solid',
                          borderColor: activeSymbolType === 'eng' ? '#3b82f6' : '#e2e8f0',
                          backgroundColor: activeSymbolType === 'eng' ? '#eff6ff' : 'white',
                          color: activeSymbolType === 'eng' ? '#1d4ed8' : '#475569',
                          cursor: 'pointer'
                        }}
                      >
                        ⚙️ 공병소대
                      </button>
                    </div>
                    <span style={{ fontSize: '9px', color: '#64748b' }}>
                      {activeSymbolType ? `[배치 모드 활성화] 지도 위의 원하는 위치를 클릭해 군사 심볼을 인스턴트 가시화하십시오.` : `부대 부호 버튼 클릭 후, 우측 맵을 정밀 탭하여 실시간 부대 전개를 전술 매핑합니다.`}
                    </span>
                    {placedSymbols.length > 1 && (
                      <button 
                        onClick={() => {
                          setPlacedSymbols([{ id: 1, type: 'mech', name: '기보대대', x: 130, y: 350 }]);
                          triggerSuccess("교육생 배치 심볼 초기화 완료");
                        }}
                        style={{ width: '100%', marginTop: '8px', padding: '4px', fontSize: '9px', backgroundColor: 'white', border: '1px solid #cbd5e1', borderRadius: '4px', color: '#ef4444', cursor: 'pointer' }}
                      >
                        배치 기호 전체 리셋
                      </button>
                    )}
                  </div>
                </div>

                {/* COLUMN 2: Tactical Grid Map View */}
                <div className="map-card-full" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="map-control-bar">
                    <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--navy-medium)' }}>
                      제1사단 작전통제구역 전술 기동 훈련 맵 (실시간 {selectedCoa === 'coa1' ? '방책 1안 공격축선' : '방책 2안 우회기동선'})
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn-workspace" 
                        style={{ padding: '4px 10px', fontSize: '11.5px', background: isDrawingMode ? 'rgba(37, 99, 235, 0.1)' : '', borderColor: isDrawingMode ? '#2563eb' : '', color: isDrawingMode ? '#2563eb' : '' }}
                        onClick={handleStartDrawing}
                        disabled={isDrawingMode}
                      >
                        {isDrawingMode ? <Loader2 className="animate-spin" size={12} /> : <Zap size={12} />}
                        <span>{drawProgress === 2 ? "방책 입력 시각화 완료" : isDrawingMode ? "공격 화살표 드로잉 중..." : "방책 수립 맵 드로잉 시작"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive Map Canvas Container */}
                  <div 
                    className="map-canvas-main" 
                    onClick={handleMapClick}
                    style={{ 
                      cursor: activeSymbolType ? 'crosshair' : 'default',
                      position: 'relative'
                    }}
                  >
                    {/* Grid lines */}
                    <div className="tactical-map-grid"></div>

                    {/* SVG Tactical Contour & Radar overlays */}
                    <svg 
                      style={{ 
                        position: 'absolute', 
                        inset: 0, 
                        width: '100%', 
                        height: '100%', 
                        pointerEvents: 'none',
                        zIndex: 0 
                      }} 
                      viewBox="0 0 800 500"
                      preserveAspectRatio="none"
                    >
                      {/* Mountain contours (North/East area) */}
                      <path d="M 500,0 C 550,60 600,30 650,80 C 700,130 750,80 800,140" fill="none" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" strokeDasharray="3 3" />
                      <path d="M 530,0 C 580,75 630,45 680,100 C 730,160 780,110 800,170" fill="none" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="1" />
                      <path d="M 560,0 C 610,90 660,60 710,120 C 760,190 790,140 800,200" fill="none" stroke="rgba(59, 130, 246, 0.07)" strokeWidth="1" />
                      
                      {/* Mountain contours (West/South area) */}
                      <path d="M 0,300 C 80,310 120,380 180,350 C 240,320 280,450 350,500" fill="none" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" strokeDasharray="3 3" />
                      <path d="M 0,330 C 70,340 100,410 160,380 C 220,350 250,470 300,500" fill="none" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="1" />
                      <path d="M 0,360 C 60,370 80,440 140,410 C 200,380 220,490 250,500" fill="none" stroke="rgba(59, 130, 246, 0.07)" strokeWidth="1" />

                      {/* Tactical Grid Polar Coordinate Circles (Radar HUD effect) */}
                      <circle cx="400" cy="250" r="120" fill="none" stroke="rgba(59, 130, 246, 0.18)" strokeWidth="1" strokeDasharray="4 4" />
                      <circle cx="400" cy="250" r="240" fill="none" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="1" />
                      <circle cx="400" cy="250" r="360" fill="none" stroke="rgba(59, 130, 246, 0.05)" strokeWidth="0.5" />
                      
                      {/* Tactical Axes */}
                      <line x1="400" y1="0" x2="400" y2="500" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="1" strokeDasharray="2 2" />
                      <line x1="0" y1="250" x2="800" y2="250" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="1" strokeDasharray="2 2" />
                      
                      {/* North Arrow Marker */}
                      <g transform="translate(30, 40)" opacity="0.4">
                        <line x1="0" y1="15" x2="0" y2="-15" stroke="#3b82f6" strokeWidth="1.5" />
                        <polygon points="0,-18 -5,-10 5,-10" fill="#3b82f6" />
                        <text x="-4" y="27" fill="#3b82f6" fontSize="10" fontWeight="bold" fontFamily="monospace">N</text>
                      </g>
                    </svg>

                    {/* Topography layout simulated */}
                    <div style={{ position: 'absolute', top: '110px', left: '130px', width: '250px', height: '24px', backgroundColor: 'rgba(59, 130, 246, 0.15)', borderTop: '2px dashed #3b82f6', borderBottom: '2px dashed #3b82f6', transform: 'rotate(-10deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', fontSize: '10px', fontWeight: 'bold' }}>
                      장애지물 (폭 50m 임진강 하천 차단선)
                    </div>

                    {/* Existing Blue Forces (friendly static) */}
                    <div className="tactical-node blue" style={{ bottom: '40px', left: '70px' }}>아-본부</div>
                    <div className="tactical-node blue" style={{ bottom: '60px', left: '230px' }}>사단-포병</div>
                    
                    {/* Existing Red Forces (enemy) */}
                    <div className="tactical-node red" style={{ top: '60px', left: '200px' }}>적-A</div>
                    <div className="tactical-node red" style={{ top: '50px', left: '340px' }}>적-HQ</div>

                    {/* Render student interactive placed symbols */}
                    {placedSymbols.map((sym) => (
                      <div 
                        key={sym.id} 
                        className="tactical-node blue" 
                        style={{ 
                          position: 'absolute', 
                          left: `${sym.x}px`, 
                          top: `${sym.y}px`, 
                          transform: 'translate(-50%, -50%)', 
                          backgroundColor: '#1d4ed8', 
                          border: '2px solid #60a5fa',
                          fontSize: '11px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '6px',
                          borderRadius: '6px',
                          boxShadow: '0 0 10px rgba(59, 130, 246, 0.6)',
                          zIndex: 10
                        }}
                      >
                        {sym.type === 'mech' && "⚔️"}
                        {sym.type === 'armor' && "🛡️"}
                        {sym.type === 'eng' && "⚙️"}
                        <span style={{ fontSize: '8px', display: 'block', marginTop: '2px', color: '#93c5fd', fontWeight: 'bold' }}>{sym.name}</span>
                      </div>
                    ))}

                    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }}>
                      <defs>
                        <marker id="blue-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6" />
                        </marker>
                      </defs>

                      {/* Animated Route drawing according to selection */}
                      {drawProgress >= 1 && (
                        <path 
                          d={selectedCoa === 'coa1' ? "M 120 400 L 210 120 L 330 80" : "M 120 400 C 180 390, 290 280, 330 80"} 
                          fill="transparent" 
                          stroke={selectedCoa === 'coa1' ? '#3b82f6' : '#10b981'} 
                          strokeWidth="4" 
                          strokeDasharray={isDrawingMode ? "10, 10" : ""}
                          markerEnd="url(#blue-arrow)"
                          style={{ transition: 'all 1s ease' }}
                        />
                      )}

                      {/* Artillery range support visual indicator */}
                      {drawProgress === 2 && (
                        <path 
                          d="M 240 380 Q 200 250, 150 150" 
                          fill="transparent" 
                          stroke="#ef4444" 
                          strokeWidth="2" 
                          strokeDasharray="2,4"
                        />
                      )}
                    </svg>

                    <div style={{ position: 'absolute', bottom: '15px', left: '15px', display: 'flex', gap: '10px', fontSize: '10px', backgroundColor: 'rgba(15, 23, 42, 0.85)', padding: '6px 10px', borderRadius: '4px', border: '1px solid #1e293b' }}>
                      <span style={{ color: selectedCoa === 'coa1' ? '#3b82f6' : '#10b981', fontWeight: 'bold' }}>
                        ■ 아군 주공 기동로 ({selectedCoa === 'coa1' ? '방책 1안 정면공격' : '방책 2안 우회공격'})
                      </span>
                      <span style={{ color: '#ef4444', fontWeight: 'bold' }}>■ 포병 화력 지원선 (15km 한계선)</span>
                    </div>

                    {activeSymbolType && (
                      <div style={{ position: 'absolute', top: '15px', right: '15px', backgroundColor: 'rgba(239, 68, 68, 0.9)', color: 'white', padding: '6px 10px', borderRadius: '6px', fontSize: '10.5px', fontWeight: 'bold', animation: 'pulse 1s infinite' }}>
                        🎯 지도 상에 군사 마킹 배치 가능 상태 (원하는 영역을 정밀 클릭하십시오)
                      </div>
                    )}
                  </div>
                </div>

                {/* COLUMN 3: AI Assistant chat box on right */}
                <div className="ai-assistant-panel" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="assistant-header" style={{ background: 'linear-gradient(135deg, #1e1b4b, #312e81)', borderBottom: '1px solid #4338ca' }}>
                    <Cpu size={16} style={{ color: '#a5b4fc' }} />
                    <span style={{ fontWeight: 'bold', color: '#f8fafc' }}>🔮 방책수립 교리절차 AI Q&A 검색기</span>
                  </div>
                  <div style={{ backgroundColor: '#eef2ff', borderBottom: '1px solid #cbd5e1', padding: '6px 12px', fontSize: '10px', color: '#4f46e5', fontWeight: 'bold' }}>
                    💡 생성형 AI 기반 방책수립 전술 교범 Q&A 및 검색 서비스
                  </div>
                  
                  <div className="chat-messages" style={{ flex: 1, overflowY: 'auto' }}>
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={`chat-bubble ${msg.sender}`}>
                        <div>{msg.text}</div>
                        {msg.ref && (
                          <div className="chat-reference-box">
                            <BookOpen size={11} />
                            <span>교리 출처: {msg.ref}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Suggest queries */}
                  <div style={{ display: 'flex', gap: '4px', padding: '0 12px 6px 12px', flexWrap: 'wrap' }}>
                    <button 
                      onClick={() => handleChatSend("방책수립의 표준 전술교리 5단계 절차를 자세히 안내해줘")} 
                      style={{ padding: '4px 8px', border: '1px solid #c084fc', borderRadius: '12px', fontSize: '10.5px', background: '#faf5ff', color: '#7c3aed', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      🔮 #방책수립 교리절차 가이드
                    </button>
                    <button 
                      onClick={() => handleChatSend("보병대대 엄호사격 거리교범 근거를 알려줘")} 
                      style={{ padding: '4px 8px', border: '1px solid #cbd5e1', borderRadius: '12px', fontSize: '10.5px', background: '#f8fafc', color: 'var(--text-secondary)', cursor: 'pointer' }}
                    >
                      #포병 사거리 교리
                    </button>
                    <button 
                      onClick={() => handleChatSend("기계화대대 하천 도하기능 제약사항은?")} 
                      style={{ padding: '4px 8px', border: '1px solid #cbd5e1', borderRadius: '12px', fontSize: '10.5px', background: '#f8fafc', color: 'var(--text-secondary)', cursor: 'pointer' }}
                    >
                      #하천 장애물 교범
                    </button>
                  </div>

                  <div className="assistant-input-area">
                    <input 
                      type="text" className="chat-input" placeholder="전술 질문을 입력하세요..." 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                    />
                    <button className="btn-chat-send" onClick={() => handleChatSend()}>
                      <Send size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 5. [P4] TACTICAL RULE CHECK TAB */}
            {activeTab === 'ruleCheck' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
                
                {/* Control bar to trigger evaluation */}
                <div className="dashboard-card" style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--navy-medium)' }}>
                      학생 수립 방안과 AI 최적 방안의 전술 모순 검사 진행
                    </span>
                    <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      지식베이스 온톨로지의 42개 군사용 교리 룰셋(Ruleset)을 실시간 대조 판정합니다.
                    </span>
                  </div>
                  <button className="btn-ingest" style={{ margin: 0 }} onClick={handleRuleCheck}>
                    {isRuleChecking ? <Loader2 className="animate-spin" size={16} /> : <Layers size={16} />}
                    <span>{isRuleChecking ? "교리 룰 대조 검증 중..." : "실시간 전술 Rule 검증 가동"}</span>
                  </button>
                </div>

                <div className="eval-split-container">
                  {/* Left: Student plan view with red error indicators */}
                  <div className="eval-half">
                    <span className="half-title" style={{ color: 'var(--navy-medium)' }}>
                      <AlertTriangle size={16} style={{ color: '#dc2626' }} />
                      <span>학생 수립 전술 방안</span>
                    </span>
                    
                    <div className="map-canvas-main" style={{ height: '240px', marginBottom: '12px', position: 'relative' }}>
                      <div className="tactical-map-grid"></div>
                      
                      {/* Violation Area Highlight Circles */}
                      {ruleCheckDone && (
                        <>
                          <div style={{
                            position: 'absolute', top: '100px', left: '110px', width: '50px', height: '50px',
                            border: '2px solid red', borderRadius: '50%', backgroundColor: 'rgba(255,0,0,0.15)',
                            animation: 'pulse 1.5s infinite'
                          }}></div>
                          <span style={{ position: 'absolute', top: '150px', left: '80px', color: 'red', fontWeight: 'bold', fontSize: '11px', textShadow: '1px 1px 2px #000' }}>
                            ⚠ 모순 [임진강 직접도하]
                          </span>

                          <div style={{
                            position: 'absolute', bottom: '60px', left: '210px', width: '60px', height: '60px',
                            border: '2px solid red', borderRadius: '50%', backgroundColor: 'rgba(255,0,0,0.15)',
                            animation: 'pulse 1.5s infinite'
                          }}></div>
                          <span style={{ position: 'absolute', bottom: '120px', left: '170px', color: 'red', fontWeight: 'bold', fontSize: '11px', textShadow: '1px 1px 2px #000' }}>
                            ⚠ 모순 [지원 사거리 초과]
                          </span>
                        </>
                      )}

                      <div className="tactical-node blue" style={{ bottom: '20px', left: '60px' }}>아-주</div>
                      <div className="tactical-node blue" style={{ bottom: '40px', left: '220px' }}>아-포</div>
                      <div className="tactical-node red" style={{ top: '30px', left: '120px' }}>적-지</div>

                      {/* Line route */}
                      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                        <defs>
                          <marker id="red-arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc2626" />
                          </marker>
                        </defs>
                        <path d="M 70 210 L 130 110 L 220 80" fill="transparent" stroke="#dc2626" strokeWidth="2.5" markerEnd="url(#red-arr)" />
                      </svg>
                    </div>

                    {/* Contradiction alert alerts list */}
                    <div className="rule-check-engine-bar" style={{ flex: 1, overflowY: 'auto' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--red-error)', display: 'block', marginBottom: '4px' }}>
                        {ruleCheckDone ? "교리 룰 위배 사항 2건 감지" : "검증 대기 중"}
                      </span>
                      {ruleCheckDone ? (
                        <>
                          <div className="rule-alert" onClick={() => setShowXaiModal('river_cross')}>
                            <AlertTriangle size={16} className="rule-alert-icon" />
                            <div>
                              <div><strong>[도하 제한 위배]</strong> 공병 대대 도하단 지원이 할당되지 않은 상태에서 폭 50m 하천 직도하 기동 계획 수립.</div>
                              <div className="rule-source">교리 원문: 장애정복 야전교범 제5-2조 ➔ [XAI 근거 보기]</div>
                            </div>
                          </div>

                          <div className="rule-alert" onClick={() => setShowXaiModal('artillery_dist')}>
                            <AlertTriangle size={16} className="rule-alert-icon" />
                            <div>
                              <div><strong>[화력 공백 위배]</strong> 주공 기동 부대의 목표 타격선 도착 시, 포병 대대의 엄호사격 한계선(15km)을 초과함.</div>
                              <div className="rule-source">교리 원문: 포병 사거리 전술교범 제3-4조 ➔ [XAI 근거 보기]</div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          상단 '실시간 전술 Rule 검증 가동' 단추를 클릭해 주십시오.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: AI Plan view, perfect compliant */}
                  <div className="eval-half">
                    <span className="half-title" style={{ color: '#16a34a' }}>
                      <CheckCircle2 size={16} />
                      <span>AI 추천 최적 방책 (교리 일치형)</span>
                    </span>

                    <div className="map-canvas-main" style={{ height: '240px', marginBottom: '12px', position: 'relative' }}>
                      <div className="tactical-map-grid"></div>
                      
                      {/* Safe highlights */}
                      {ruleCheckDone && (
                        <>
                          <div style={{
                            position: 'absolute', top: '110px', left: '190px', width: '36px', height: '36px',
                            border: '2px solid #16a34a', borderRadius: '50%', backgroundColor: 'rgba(22,163,74,0.15)'
                          }}></div>
                          <span style={{ position: 'absolute', top: '150px', left: '180px', color: '#22c55e', fontWeight: 'bold', fontSize: '10.5px', textShadow: '1px 1px 2px #000' }}>
                            ✔ 교량자산 엄호 완료
                          </span>

                          <div style={{
                            position: 'absolute', bottom: '110px', left: '190px', width: '36px', height: '36px',
                            border: '2px solid #16a34a', borderRadius: '50%', backgroundColor: 'rgba(22,163,74,0.15)'
                          }}></div>
                          <span style={{ position: 'absolute', bottom: '150px', left: '180px', color: '#22c55e', fontWeight: 'bold', fontSize: '10.5px', textShadow: '1px 1px 2px #000' }}>
                            ✔ 포병 전진 배치 (12km 내)
                          </span>
                        </>
                      )}

                      <div className="tactical-node blue" style={{ bottom: '20px', left: '60px' }}>아-주</div>
                      {/* Port support node moved forward to cover */}
                      <div className="tactical-node blue" style={{ bottom: '120px', left: '190px', border: '1.5px solid #16a34a', color: '#16a34a' }}>아-포</div>
                      <div className="tactical-node red" style={{ top: '30px', left: '120px' }}>적-지</div>

                      {/* Safe bypassing route */}
                      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                        <defs>
                          <marker id="green-arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#16a34a" />
                          </marker>
                        </defs>
                        <path d="M 70 210 C 130 190, 200 130, 150 50" fill="transparent" stroke="#16a34a" strokeWidth="2.5" markerEnd="url(#green-arr)" />
                      </svg>
                    </div>

                    <div style={{ padding: '16px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', fontSize: '13px', lineHeight: '1.45', flex: 1 }}>
                      <strong style={{ color: '#16a34a', display: 'block', marginBottom: '6px' }}>✔ AI 방책 무결성 검증 통과 (100% 정합)</strong>
                      <p style={{ margin: 0, color: '#14532d' }}>
                        AI 추천 방책은 포병 자산(아-포)을 사전에 5.5km 강 하단 전진 배치하여 기동 부대 도합 시 완벽한 엄호 화력권을 제공하도록 설계되었으며, 기동 경로를 교량이 확보된 우측 교리 우회 통로로 우회 수립하여 하천 도하 전술 모순을 원천 회피하였습니다.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2-Column Evaluation Console & Metric Board Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '8px' }}>
                  
                  {/* Bottom Column A: AI Tactical Reasoning Console Terminal */}
                  <div style={{
                    backgroundColor: '#090d16', borderRadius: '12px', border: '1px solid #1e293b', padding: '16px',
                    display: 'flex', flexDirection: 'column', height: '260px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #1e293b', paddingBottom: '8px', marginBottom: '8px' }}>
                      <Cpu size={14} style={{ color: '#60a5fa' }} />
                      <span style={{ color: '#e2e8f0', fontSize: '12.5px', fontWeight: 'bold' }}>KNOWLEARN AI 전술 추론 엔진 서버 실시간 로그</span>
                      <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto', alignItems: 'center' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: isRuleChecking ? '#22c55e' : '#ef4444', animation: isRuleChecking ? 'pulse 1s infinite' : '' }}></span>
                        <span style={{ fontSize: '9px', color: '#64748b' }}>{isRuleChecking ? "RUNNING" : "STANDBY"}</span>
                      </div>
                    </div>

                    <div style={{
                      flex: 1, overflowY: 'auto', fontFamily: 'monospace', fontSize: '11px', color: '#38bdf8',
                      lineHeight: '1.6', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '4px'
                    }}>
                      {(!ruleCheckLogs || ruleCheckLogs.length === 0) ? (
                        <div style={{ color: '#64748b', fontStyle: 'italic', padding: '12px 0' }}>
                          상단 '실시간 전술 Rule 검증 가동' 단추를 누르면 추론 가상 서버가 작동하여 지식베이스 규칙 대조 추론 실시간 콘솔 출력을 개시합니다...
                        </div>
                      ) : (
                        ruleCheckLogs.map((log, index) => {
                          if (!log || typeof log !== 'string') return null;
                          const isError = log.startsWith('❌');
                          const isSuccess = log.startsWith('✅');
                          const isWarn = log.startsWith('⚠');
                          const color = isError ? '#ef4444' : isSuccess ? '#22c55e' : isWarn ? '#fbbf24' : '#38bdf8';
                          return (
                            <div key={index} style={{ color }}>
                              {log}
                            </div>
                          );
                        })
                      )}
                      {isRuleChecking && (
                        <div style={{ color: '#64748b', animation: 'pulse 1.1s infinite' }}>■ AI 추론 프로세스 가동 중...</div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Column B: 5 COA evaluation metric scores board */}
                  <div className="dashboard-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', height: '260px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--navy-medium)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Activity size={14} style={{ color: '#2563eb' }} />
                        <span>합참 교리 기반 5대 공식 방책평가(COA) 분석 지표</span>
                      </span>
                      {ruleCheckDone && (
                        <button 
                          onClick={() => setShowPrintReport(true)}
                          style={{
                            padding: '4px 8px', fontSize: '10.5px', backgroundColor: '#0f172a', color: 'white',
                            border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 'bold'
                          }}
                        >
                          <FileText size={11} />
                          <span>종합 평가서 인쇄</span>
                        </button>
                      )}
                    </div>

                    {!ruleCheckDone ? (
                      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: '12px', fontStyle: 'italic' }}>
                        검증을 가동하면 적합성, 타당성, 수용성 등 정량적 방책 채점 매트릭스가 산출됩니다.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' }}>
                        {[
                          { key: 'suitability', label: '적합성 (Suitability)', desc: '임무 완수가 교리적으로 가용한가?' },
                          { key: 'feasibility', label: '타당성 (Feasibility)', desc: '시간, 자원, 지형 내 실행 가능한가?' },
                          { key: 'acceptability', label: '수용성 (Acceptability)', desc: '피해 대비 가치가 적합한가?' },
                          { key: 'distinguishability', label: '독창성 (Distinguishability)', desc: '방책안 간 궤적 차별성이 완벽한가?' },
                          { key: 'completeness', label: '완전성 (Completeness)', desc: '기동/화력/공병 통합 요소를 갖추었는가?' }
                        ].map((metric) => {
                          const studentVal = evaluationScores.student[metric.key as keyof typeof evaluationScores.student];
                          const aiVal = evaluationScores.ai[metric.key as keyof typeof evaluationScores.ai];
                          return (
                            <div key={metric.key} style={{ fontSize: '11px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '2px' }}>
                                <span>{metric.label}</span>
                                <span style={{ fontSize: '9px', color: '#64748b' }}>{metric.desc}</span>
                              </div>
                              
                              {/* Gauge representation */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ width: '45px', color: '#3b82f6', fontWeight: 'bold', fontSize: '10px', textAlign: 'right' }}>학생 {studentVal}점</span>
                                <div style={{ flex: 1, height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', position: 'relative', overflow: 'hidden' }}>
                                  <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${studentVal}%`, backgroundColor: '#3b82f6', borderRadius: '3px', transition: 'all 0.5s ease' }}></div>
                                </div>
                                <div style={{ flex: 1, height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', position: 'relative', overflow: 'hidden' }}>
                                  <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${aiVal}%`, backgroundColor: '#10b981', borderRadius: '3px', transition: 'all 0.5s ease' }}></div>
                                </div>
                                <span style={{ width: '35px', color: '#10b981', fontWeight: 'bold', fontSize: '10px' }}>AI {aiVal}점</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                </div>

            {/* Print report modal simulator */}
            {showPrintReport && (
              <div style={{
                position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 2000,
                display: 'flex', alignItems: 'center', justifyContent: 'center', overflowY: 'auto', padding: '20px'
              }} onClick={() => setShowPrintReport(false)}>
                <div style={{
                  backgroundColor: 'white', padding: '30px', borderRadius: '16px', width: '700px',
                  display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 15px 35px rgba(0,0,0,0.35)'
                }} onClick={e => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '12px' }}>
                    <div>
                      <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold' }}>제1사단 작전통제 사령부 공문서 양식</span>
                      <h2 style={{ fontSize: '18px', color: '#0f172a', fontWeight: 'bold', margin: '2px 0 0 0' }}>📂 AI 전술 방책 종합 평가서 (COA Assessment Report)</h2>
                    </div>
                    <button onClick={() => setShowPrintReport(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '20px', fontWeight: 'bold' }}>×</button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11px' }}>
                    <div><strong>부서:</strong> 작전처 전술교육과</div>
                    <div><strong>평가자:</strong> KNOWLEARN AI 서버</div>
                    <div><strong>대상 훈련생:</strong> 기갑대대장_교육생</div>
                    <div><strong>평가일시:</strong> 2026. 05. 12</div>
                  </div>

                  <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                    <div style={{ backgroundColor: '#0f172a', color: 'white', padding: '8px 12px', fontSize: '12px', fontWeight: 'bold' }}>
                      학생 수립 방책 입력 사양
                    </div>
                    <div style={{ padding: '12px', fontSize: '11.5px', lineHeight: '1.6', color: '#334155' }}>
                      • <strong>선택 방안:</strong> {selectedCoa === 'coa1' ? '방책 1안 (정면 강습)' : '방책 2안 (우측 교리우회)'}<br />
                      • <strong>목표 진격속도:</strong> {coaSpeed} km/h<br />
                      • <strong>포병 배탄량:</strong> {coaArtilleryQty} 발<br />
                      • <strong>공병 교량가설중대 지원:</strong> {coaEngineerAttached ? '배속 배정 완료' : '⚠ 배속 누락 (교리 위배)'}
                    </div>
                  </div>

                  <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                    <div style={{ backgroundColor: '#ef4444', color: 'white', padding: '8px 12px', fontSize: '12px', fontWeight: 'bold' }}>
                      AI 교리 룰셋 매트릭스 검증 결과 (모순 경보)
                    </div>
                    <div style={{ padding: '12px', fontSize: '11.5px', color: '#334155' }}>
                      {selectedCoa === 'coa1' ? (
                        <>
                          <div style={{ color: '#b91c1c', fontWeight: 'bold', marginBottom: '4px' }}>⚠ 치명적 교리 오류 2건 감지:</div>
                          1. [장애정복교범 제5-2조 위배] 공병 부교 조대 없이 수심 2.2m 임진강 하천 강습도섭 시 대대적인 부대 침수 정체 발생.<br />
                          2. [포병전술교범 제3-4조 위배] 주공 기동선과 포병 엄호진지 간 사거리 한계(15km) 초과로 인한 근접 엄호 화력 공백 발생.
                        </>
                      ) : (
                        <span style={{ color: '#15803d', fontWeight: 'bold' }}>✅ 검증 완료: 발견된 교리 위배사항 및 작전 모순이 존재하지 않습니다. AI 최적 우회 궤적과 일치합니다.</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#0f172a', marginBottom: '8px' }}>
                      5대 전술평가 요소 계량 집계
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', textAlign: 'center' }}>
                      {[
                        { name: '적합성 (Suitability)', score: evaluationScores.student.suitability },
                        { name: '타당성 (Feasibility)', score: evaluationScores.student.feasibility },
                        { name: '수용성 (Acceptability)', score: evaluationScores.student.acceptability },
                        { name: '독창성 (Distinguishability)', score: evaluationScores.student.distinguishability },
                        { name: '완전성 (Completeness)', score: evaluationScores.student.completeness }
                      ].map((item, i) => (
                        <div key={i} style={{ padding: '10px 4px', backgroundColor: '#f1f5f9', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                          <span style={{ display: 'block', fontSize: '8px', color: '#64748b', fontWeight: 'bold', marginBottom: '4px' }}>{item.name}</span>
                          <span style={{ fontSize: '16px', fontWeight: 'bold', color: item.score >= 70 ? '#16a34a' : '#ef4444' }}>{item.score}점</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                    <button 
                      onClick={() => window.print()}
                      style={{ flex: 1, padding: '10px', backgroundColor: '#0f172a', color: 'white', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      <FileText size={14} />
                      <span>보고서 인쇄 및 내보내기 (PDF)</span>
                    </button>
                    <button 
                      onClick={() => setShowPrintReport(false)}
                      style={{ width: '100px', padding: '10px', backgroundColor: '#cbd5e1', color: '#334155', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      닫기
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* XAI Explanation popup simulator */}
                {showXaiModal && (
                  <div style={{
                    position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }} onClick={() => setShowXaiModal(null)}>
                    <div style={{
                      backgroundColor: 'white', padding: '24px', borderRadius: '12px', width: '450px',
                      display: 'flex', flexDirection: 'column', gap: '14px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                    }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                        <strong style={{ fontSize: '15px', color: 'var(--navy-medium)' }}>
                          {showXaiModal === 'river_cross' ? "장애정복 야전교범 제5-2조 교리 원문 및 지식 링크" : "포병 사거리 전술교범 제3-4조 교리 원문 및 지식 링크"}
                        </strong>
                        <button onClick={() => setShowXaiModal(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>×</button>
                      </div>
                      
                      <p style={{ fontSize: '13px', lineHeight: '1.5', color: '#334155', margin: 0, backgroundColor: '#f8fafc', padding: '12px', borderRadius: '6px', borderLeft: '3px solid #3b82f6' }}>
                        {showXaiModal === 'river_cross' ? (
                          "\"폭 30m를 초과하고 도섭 깊이가 1.2m를 초과하는 전술 하천 기동 시, 장갑 보병 대대의 단독 도하는 엄격히 제한된다. 반드시 공병 작전단 예하 부교 가설 중대 또는 간이 조립 교량 소대가 배속되어 안전 통제선 및 상하류 관측 초소를 확보한 상태에서만 기동을 개시한다.\""
                        ) : (
                          "\"주공 기동 대대가 종심 공격 작전을 수행할 시, 지원 포병 대대는 기동 대대 진격 속도와 정합하여 사거리 한계선 80% (12km 내외) 구역 내로 전진 진지를 변환하여 위치해야 공격 중 화력 공백 및 모순 기동 상황을 방지한다.\""
                        )}
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                        <span style={{ fontWeight: 'bold' }}>연결된 지식 그래프 트리플 속성:</span>
                        <code style={{ background: '#f1f5f9', padding: '6px', borderRadius: '4px', fontSize: '11px' }}>
                          {showXaiModal === 'river_cross' ? (
                            "ManeuverUnit(기계화대대) ➔ CrossObstacle(장애기동) ➔ Requires(요구조건) ➔ CombatEngineer(공병지원)"
                          ) : (
                            "ArtilleryUnit(포병대대) ➔ FireSupportRange(사거리) ➔ Limits(한계조건) ➔ ManeuverManeuver(아군주공)"
                          )}
                        </code>
                      </div>
                      <button className="btn-workspace" style={{ alignSelf: 'flex-end', marginTop: '10px' }} onClick={() => setShowXaiModal(null)}>닫기</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 6. [P5] PERFORMANCE & DATA LOOP TAB */}
            {/* 6. [P5] PERFORMANCE & DATA LOOP TAB - GEARED FOR GOLDEN COA RETRAINING */}
            {activeTab === 'feedbackLoop' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Visual Flywheel Process Board */}
                <div className="status-card" style={{ backgroundColor: '#faf5ff', border: '1px solid #e9d5ff' }}>
                  <div className="status-header">
                    <span style={{ color: '#7c3aed', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <RefreshCw className={isSynthesizing ? "animate-spin" : ""} size={14} />
                      <span>자율진화형 전술 AI 재학습 데이터 환류 (Self-Evolving Tactical AI Loop)</span>
                    </span>
                    <span style={{ color: '#6b21a8', fontWeight: 'bold', fontSize: '11px' }}>최종 데이터 루프 가동율: 100%</span>
                  </div>
                  <p style={{ fontSize: '11.5px', color: '#581c87', margin: '4px 0 0 0', lineHeight: '1.4' }}>
                    훈련생들의 개별 우수 방책 데이터를 교리적으로 혼합(Best-COA Synthesis)하여 가장 완벽한 <strong>"Golden-COA (전방 최선 작전계획)"</strong>를 자동 도출하고, 이를 다음 차수 훈련 시나리오 RAG 지식 및 대항군 기동 규칙에 영구 가중치로 자율 재학습 환류합니다.
                  </p>
                </div>

                {/* 2-Column Synthesis Board */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '16px' }}>
                  
                  {/* Left Column: Source Candidate COAs */}
                  <div className="dashboard-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--navy-medium)', display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                      <BookOpen size={14} style={{ color: '#7c3aed' }} />
                      <span>원천 우수 전술 방책 후보군 (Source Candidate COAs)</span>
                    </span>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {[
                        { student: "소위 김철수", rank: "기갑소대장", name: "임진강 정면 부교 도섭 돌파", desc: "공병 부교 지원 가설 배속을 활성화하여 기습적인 수심 2.2m 임진강 정면 강습 도하 정합화 성공.", badge: "공병 지원안" },
                        { student: "중위 이영희", rank: "보병중대장", name: "임진강 우측 교리우회 우회침투", desc: "적 방비가 취약한 우측 연안 궤적을 AI 예상 궤적과 정합하여 작전 모순 위배 0건 완수.", badge: "우선 기동선" },
                        { student: "대위 박민수", rank: "전투공병대대 작전장교", name: "화력-공병 통합 도하 기동", desc: "지원 포병 변환 진지를 기동로 8km 한계선 내로 전진 전술 배치하여 화력 공백을 교리적 차단.", badge: "화력 엄호안" }
                      ].map((item, i) => (
                        <div key={i} style={{ backgroundColor: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', alignItems: 'center' }}>
                            <strong style={{ color: '#1e293b' }}>{item.student} ({item.rank})</strong>
                            <span style={{ backgroundColor: '#f3e8ff', color: '#6b21a8', fontSize: '8.5px', padding: '1px 5px', borderRadius: '4px', fontWeight: 'bold' }}>{item.badge}</span>
                          </div>
                          <span style={{ color: '#2563eb', fontWeight: 'bold', display: 'block', marginBottom: '2px' }}>• {item.name}</span>
                          <span style={{ color: '#64748b', fontSize: '10px', lineHeight: '1.3' }}>{item.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: AI Merging Engine Console */}
                  <div className="dashboard-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--navy-medium)', display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                      <Cpu size={14} style={{ color: '#2563eb' }} />
                      <span>최선 방책(Golden-COA) 자동 합성 및 재학습 가동판</span>
                    </span>

                    {!isSynthesizing && !synthesisDone ? (
                      <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '40px 0', textAlign: 'center' }}>
                        <p style={{ fontSize: '11.5px', color: '#64748b', margin: 0, fontStyle: 'italic' }}>
                          좌측 3대 정예 방책 데이터셋을 융합 연산하여 최선의 단일 골든 궤적(Golden-COA)을 도출합니다.
                        </p>
                        <button 
                          className="btn-approve-loop" 
                          onClick={handleStartSynthesis}
                          style={{
                            padding: '10px 20px', fontSize: '12px', gap: '8px',
                            background: 'linear-gradient(135deg, #7c3aed, #3b82f6)', border: 'none', color: 'white', borderRadius: '8px'
                          }}
                        >
                          <Award size={15} />
                          <span>Golden-COA 합성 및 차세대 AI 재학습 기동</span>
                        </button>
                      </div>
                    ) : isSynthesizing ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 'bold' }}>
                          <span style={{ color: '#7c3aed', animation: 'pulse 1s infinite' }}>🤖 군사 AI 자율진화 피처 융합 연산 중...</span>
                          <span>{synthesisProgress}%</span>
                        </div>
                        <div className="progress-bar-bg" style={{ height: '8px' }}>
                          <div className="progress-bar-fill" style={{ width: `${synthesisProgress}%`, background: 'linear-gradient(90deg, #7c3aed, #3b82f6)' }}></div>
                        </div>

                        {/* Realtime compilation logs mockup */}
                        <div style={{
                          backgroundColor: '#0f172a', color: '#38bdf8', fontFamily: 'monospace', fontSize: '10.5px',
                          padding: '10px', borderRadius: '8px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto'
                        }}>
                          <div>[COMPILE] 기갑대대 도하 속도 피처 백터 정규화 중...</div>
                          {synthesisProgress > 25 && <div>[RESOLVE] 수심 2.2m 지점 공병 가교 전술 가용성 체크... OK</div>}
                          {synthesisProgress > 50 && <div>[MERGE] 기습 도하 궤적과 포병 사거리 전방 진지 한계선 기하학적 융합 완료.</div>}
                          {synthesisProgress > 75 && <div>[OPTIMIZE] 최적 교리 준수안 Golden-COA 군사 데이터셋 포맷 생성...</div>}
                          {synthesisProgress >= 100 && <div>[SUCCESS] 군사 온톨로지 트리플 노드 재학습 파라미터 배포 준비 완료!</div>}
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', animation: 'fadeIn 0.5s ease' }}>
                        
                        {/* Golden COA Spec Card */}
                        <div style={{
                          backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', padding: '14px', borderRadius: '10px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#065f46', fontWeight: 'bold', fontSize: '12.5px', marginBottom: '6px' }}>
                            <CheckCircle2 size={16} />
                            <span>합성 완결: 임진강 도하 최적화 Golden-COA</span>
                          </div>
                          
                          <div style={{ fontSize: '11px', color: '#047857', lineHeight: '1.5', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div>• <strong>기동 궤적 계획:</strong> 소위 김철수안(정면 기습) + 중위 이영희안(우측 엄호선) 융합 ➔ 범람 지역 선제 우회 하천 강습 돌파 궤적 도출.</div>
                            <div>• <strong>전투 공병 배속:</strong> 대위 박민수안(안전율 가교 연동) ➔ 범람 깊이 최적 부교 가설 중대 지원 교리 100% 매핑.</div>
                            <div>• <strong>포병 화력 배치:</strong> 포병 변환 진지를 종심공격 부대와 정합하여 사거리 8km 엄호선 확보 ➔ 화력 공백 지율 0.00% 달성.</div>
                          </div>
                        </div>

                        {/* Success Message Banner */}
                        <div style={{
                          backgroundColor: '#f3e8ff', border: '1px solid #d8b4fe', padding: '12px', borderRadius: '8px',
                          fontSize: '11px', color: '#6b21a8', display: 'flex', alignItems: 'center', gap: '8px'
                        }}>
                          <RefreshCw className="animate-spin" size={14} style={{ color: '#9333ea' }} />
                          <span><strong>자율 진화 완료!</strong> 최선 방책이 군 지식 그래프 개념 노드로 편입되어 차세대 대항군 훈련 가중치에 피드백 적용되었습니다. (총 개념사전: <strong>{conceptCount}개</strong>)</span>
                        </div>

                        <button 
                          className="btn-workspace"
                          onClick={() => {
                            setSynthesisDone(false);
                            setSynthesisProgress(0);
                          }}
                          style={{ alignSelf: 'flex-end', padding: '4px 10px', fontSize: '10px' }}
                        >
                          합성 새로고침
                        </button>
                      </div>
                    )}

                  </div>

                </div>

              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}
