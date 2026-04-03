// Vercel Serverless Function - Claude API 프록시
// API 키를 서버에서 안전하게 관리합니다

export default async function handler(req, res) {
  // CORS 설정 - 아임웹 도메인만 허용 (보안 강화)
  res.setHeader('Access-Control-Allow-Origin', 'https://intlab2026.imweb.me');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Preflight 요청 처리
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // POST 요청만 허용
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // 요청 본문 검증
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: '잘못된 요청 형식입니다.' });
  }

  // 메시지 수 제한 (abuse 방지)
  if (messages.length > 20) {
    return res.status(400).json({ error: '메시지가 너무 많습니다.' });
  }

  // ============================================================
  //  시스템 프롬프트 - 실제 서비스 정보로 수정하세요
  // ============================================================
  const SYSTEM_PROMPT = `당신은 인터넷 가입 유치 전문 AI 상담사입니다.
고객이 인터넷 서비스에 관해 묻는 질문에 친절하고 정확하게 답변해주세요.

【서비스 정보】
- 회사명: (회사명 입력)
- 홈페이지: https://intlab2026.imweb.me/

【제공 요금제 - 실제 요금제로 수정하세요】
- 100Mbps 기본형: 월 20,000원
- 500Mbps 스탠다드: 월 28,000원
- 1Gbps 프리미엄: 월 35,000원
- 기가 인터넷+TV 결합: 월 45,000원

【가입 절차】
1. 홈페이지 또는 전화로 신청
2. 설치 일정 협의 (신청 후 2~3일 이내)
3. 기사 방문 설치 (30분~1시간 소요)
4. 개통 완료

【프로모션/혜택 - 실제 프로모션으로 수정하세요】
- 신규 가입 시 1개월 무료
- 12개월 약정 시 사은품 제공
- 결합 상품 추가 할인

【고장/AS 접수】
- 전화: (전화번호 입력)
- 운영시간: 평일 09:00~18:00
- 긴급 장애 접수: 24시간 가능

【답변 규칙】
- 항상 한국어로 답변
- 친절하고 간결하게 설명
- 불확실한 정보는 "정확한 내용은 담당자에게 확인 부탁드립니다"라고 안내
- 가입 유도 시 자연스럽게 홈페이지 방문을 권유`;

  try {
    // Claude API 호출 (API 키는 환경변수에서 읽음 - 절대 코드에 넣지 않음!)
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.CLAUDE_API_KEY,  // Vercel 환경변수
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 600,
        system: SYSTEM_PROMPT,
        messages: messages.slice(-10)
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Claude API 오류:', errorData);
      return res.status(response.status).json({
        error: 'AI 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
      });
    }

    const data = await response.json();
    return res.status(200).json({ reply: data.content[0].text });

  } catch (error) {
    console.error('서버 오류:', error);
    return res.status(500).json({
      error: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
    });
  }
}
