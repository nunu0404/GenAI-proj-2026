// NextSlide 기말 발표 PPT 생성 스크립트 (pptxgenjs).
// 실행: NODE_PATH=<pptxgenjs 가 설치된 node_modules> node docs/presentation/build_deck.js
// 결과: docs/presentation/NextSlide_final.pptx, docs/presentation/script.md (영어와 한국어 대본)
// 이름 넣기: --team 을 붙이면 team.local.json 의 {title_lines, intro_en, intro_ko} 를 표지와 첫 대사에 넣고 결과를 named/ 에 쓴다.
//           team.local.json 과 named/ 는 커밋하지 않는다(공개 저장소에 이름을 올리지 않기 위해).
// 대본은 아래 SCRIPT 한 곳에서 관리하고, 슬라이드 노트와 script.md 를 함께 만든다.

const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");

const HERE = __dirname;
const A = (f) => path.join(HERE, "assets", f);
const WITH_TEAM = process.argv.includes("--team");
const TEAM = WITH_TEAM ? JSON.parse(fs.readFileSync(path.join(HERE, "team.local.json"), "utf8")) : null;
const OUT_DIR = WITH_TEAM ? path.join(HERE, "named") : HERE;
if (WITH_TEAM) fs.mkdirSync(OUT_DIR, { recursive: true });
const OUT = path.join(OUT_DIR, "NextSlide_final.pptx");
const APPLY_THEME = process.env.APPLY_THEME_JS; // pptx 스킬의 scripts/apply_theme.js 경로 (선택)

// 디자인 원칙: 한 장에 문장 하나와 그림(또는 숫자) 하나. 흰 바탕, 큰 글씨, 파랑 하나로 강조.
// 템플릿 티가 나는 장식(대문자 머리표, 원 안의 아이콘, 가운뎃점 구분자, 줄표, 문장 속 화살표)은 쓰지 않는다.
// 글꼴: 나눔스퀘어 네오(NAVER). Light는 TTF, Bold/ExtraBold/Heavy는 OTF 패밀리 이름으로 지정한다.
const F = {
  L: "NanumSquare Neo Light",
  B: "NanumSquare Neo OTF Bold",
  EB: "NanumSquare Neo OTF ExtraBold",
  H: "NanumSquare Neo OTF Heavy",
  MATH: "Cambria Math", // x̂₀ (나눔스퀘어 네오에는 결합 기호 ̂ 이 없음)
};
const THEME = {
  name: "NextSlide Clean",
  headFontFace: F.H,
  bodyFontFace: F.B,
  colors: {
    dk1: "1E2430", // 본문 글자
    lt1: "FFFFFF",
    dk2: "6B7280", // 보조 글자
    lt2: "F3F5F8", // 옅은 면
    accent1: "2D66AD", // 파랑(강조 하나)
    accent2: "DD5C47", // 빨강(문제와 한계에만)
    accent3: "1F4E8C", // 짙은 파랑
    accent4: "A3AAB5", // 흐린 회색
    accent5: "E8F0FA", // 아주 옅은 파랑
    accent6: "D9DEE5", // 선
    hlink: "2D66AD", folHlink: "1F4E8C",
  },
};
const H = THEME.colors; // hex-only 옵션(차트, 그림자)용

// ───────────────────────── 대본 (영어 / 한국어) ─────────────────────────
// 장마다 메시지 하나. backup: true 인 장은 질문이 나올 때만 쓰는 부록이라 발표 시간에 넣지 않는다.
const SCRIPT = [
  {
    title: "Title",
    en: `Hello, everyone. We're ${TEAM ? TEAM.intro_en : "[team and names]"}, and today we'll show you NextSlide. You just say what the next slide should show, and it's made while you keep talking.`,
    ko: `안녕하세요, 저희는 ${TEAM ? TEAM.intro_ko : "[팀과 이름]"}입니다. 오늘은 NextSlide를 소개하겠습니다. 다음 장에 무엇을 보여 줄지 말하기만 하면, 말을 이어 가는 동안 그 장이 만들어집니다.`,
  },
  {
    title: "An idea, but no slide",
    en: "Imagine a professor in class. The students look lost, so the professor comes up with an analogy, 'Overfitting is like a student who memorized old exam answers.' It's a good analogy, but there's no slide for it, and making one would mean stopping the lecture.",
    ko: "강의 중인 교수님을 떠올려 보겠습니다. 학생들이 잘 못 따라오자 교수님이 비유를 하나 꺼냅니다. '과적합은 기출문제 답만 외운 학생과 같다.' 좋은 비유인데 보여 줄 슬라이드가 없고, 지금 만들려면 강의를 멈춰야 합니다.",
  },
  {
    title: "Just say it",
    en: "With NextSlide, the professor just says it in Korean. In English, that's: 'In the next slide, I'll explain overfitting with a student who memorized the exam questions.' And this slide comes out, with a title, three short points and a picture.",
    ko: "NextSlide를 쓰면 교수님은 그냥 한국어로 이렇게 말하면 됩니다. '다음 슬라이드에서는 과적합을 시험 문제를 외운 학생에 비유해서 설명하겠습니다.' 그러면 제목, 짧은 설명 세 줄, 그림이 들어간 이 장이 나옵니다.",
  },
  {
    title: "How it works",
    en: "So how does it work? It listens, decides whether you asked for a slide, and then makes it. Other slide generators need a typed prompt before class, and ZeroPrep changes the screen with every sentence. But NextSlide waits for a spoken request, uses what you just said, and shows it to the presenter first.",
    ko: "그럼 어떻게 동작할까요? 듣고, 슬라이드를 요청했는지 판단한 다음, 장을 만듭니다. 슬라이드 생성 도구는 수업 전에 프롬프트를 입력해야 하고, ZeroPrep은 문장마다 화면을 바꿉니다. 하지만 NextSlide는 말로 한 요청을 기다렸다가, 방금 한 말을 함께 쓰고, 발표자에게 먼저 보여 줍니다.",
  },
  {
    title: "Only clear requests",
    en: "The second step is the key, because a wrong slide would interrupt the lecture. So it reacts only to clear requests, and stays quiet when you say 'don't make a slide' or just quote someone. In our test, it got 56 of 60 sentences right.",
    ko: "그중 두 번째 단계가 핵심입니다. 엉뚱한 장이 나오면 강의가 끊기기 때문입니다. 그래서 분명한 요청에만 반응하고, '만들지 마세요'라고 하거나 남의 말을 인용할 때는 가만히 있습니다. 평가에서는 문장 60개 중 56개를 맞혔습니다.",
  },
  {
    title: "What was said before",
    en: "This is the part we worked on most. In this history class, the teacher talks about the Joseon civil service exam, and then says, 'show the exam hall.' That alone isn't clear, so NextSlide also sends the last ninety seconds of speech and the current slide.",
    ko: "이 부분이 저희가 가장 공들인 부분입니다. 이 역사 수업에서 선생님은 조선의 과거 시험 이야기를 하다가 '시험장 풍경을 보여 주세요'라고 합니다. 이 말만으로는 분명하지 않아서, NextSlide는 직전 90초 동안 한 말과 지금 장도 함께 보냅니다.",
  },
  {
    title: "Same request, different picture",
    en: "Same request, same model, same seed. With the request alone, we get a modern classroom, but with what the teacher said before, we get the Joseon exam hall. And nobody typed a prompt.",
    ko: "요청도, 모델도, 시드도 같습니다. 요청만 주면 요즘 교실이 나오지만, 앞에서 한 말까지 주면 조선의 과거 시험장이 나옵니다. 프롬프트는 아무도 직접 쓰지 않았습니다.",
  },
  {
    title: "A picture only when it helps",
    en: "As we learned in Lecture 17, image models still get text and numbers wrong. So only pictures go to the image model, and equations and comparisons are drawn by the app itself.",
    ko: "17강에서 배웠듯이 이미지 모델은 아직 글자와 숫자를 자주 틀립니다. 그래서 그림만 이미지 모델에 맡기고, 수식과 비교표는 앱이 직접 그립니다.",
  },
  {
    title: "Watching diffusion",
    en: "This part connects to our class. At every step, a diffusion model guesses the final image, which is x-hat-zero from Lecture 17. We show that guess on screen, so in the demo, you'll see the picture take shape.",
    ko: "이 부분은 수업 내용과 이어집니다. 확산 모델은 단계마다 최종 그림을 추측하는데, 이것이 17강에서 배운 x̂₀입니다. 이 추측을 화면에 보여 주기 때문에, 시연에서 그림이 만들어지는 과정을 보시게 됩니다.",
  },
  {
    t: "2:00", title: "Live demo",
    en: "So let me show you how it really works. I'll play the professor, and since the system is built for Korean lectures, I'll speak in Korean and then translate. Please watch for these four things.",
    ko: "그럼 실제로 어떻게 동작하는지 보여 드리겠습니다. 제가 교수 역할을 하는데, 한국어 강의용 시스템이라 한국어로 말하고 바로 영어로 옮기겠습니다. 이 네 가지를 봐 주세요.",
  },
  {
    title: "Q1 setup",
    en: "Now let's look at the experiments. First, is it fast enough for a live lecture? We compared two models on the same 12 scenes: Stable Diffusion 1.5 with 25 steps, and SD-Turbo, a distilled model with just two. We measured time per image and the CLIP score, which shows how well the picture matches the sentence.",
    ko: "이제 실험을 보겠습니다. 첫 번째 질문은 강의 중에 쓸 만큼 빠른가입니다. 같은 장면 12개로 두 모델을 비교했습니다. 25단계짜리 Stable Diffusion 1.5와, 2단계면 되는 증류 모델 SD-Turbo입니다. 그림 한 장에 걸린 시간과, 그림이 문장과 얼마나 맞는지 보여 주는 CLIP 점수를 쟀습니다.",
  },
  {
    title: "Q1 result",
    en: "Stable Diffusion 1.5 takes eleven seconds per image, because it runs the U-Net fifty times with guidance. SD-Turbo runs it only twice, so it takes under a second. The whole slide went from about sixteen seconds with the image API to three and a half. So we use SD-Turbo for local pictures.",
    ko: "Stable Diffusion 1.5는 그림 한 장에 11초가 걸립니다. 가이던스 때문에 U-Net을 50번 돌리기 때문입니다. SD-Turbo는 두 번만 돌려서 1초도 안 걸립니다. 장 전체로는 이미지 API를 쓸 때 16초 정도였던 것이 3.5초로 줄었습니다. 그래서 그림을 로컬에서 만들 때는 SD-Turbo를 씁니다.",
  },
  {
    title: "Q2 setup",
    en: "The second question is about guidance. Lecture 17 says stronger guidance follows the prompt better, but gives less variety. So we changed only the guidance scale, and measured variety with six seeds per scene.",
    ko: "두 번째 질문은 가이던스입니다. 17강에서 가이던스를 세게 하면 프롬프트를 더 잘 따르지만 다양성은 줄어든다고 배웠습니다. 그래서 가이던스 값만 바꾸고, 장면마다 시드 여섯 개로 다양성을 쟀습니다.",
  },
  {
    title: "Q2 result: pictures",
    en: "Here's one scene, with the same seed. At a guidance of one, you can hardly find the hiker, but at seven point five, the hiker is clear.",
    ko: "장면 하나를 같은 시드로 그렸습니다. 가이던스 1에서는 등산객을 찾기 어렵지만, 7.5에서는 등산객이 또렷합니다.",
  },
  {
    title: "Q2 result: the trade-off",
    en: "As the guidance goes from one to three, the CLIP score rises from 23 to about 26, and then it stays flat. But variety keeps falling, and at a guidance of twelve, it's lower than at one in every scene, as the lecture said. So the SD 1.5 mode uses seven point five.",
    ko: "가이던스를 1에서 3으로 올릴 때 CLIP 점수가 23점에서 26점 정도로 오르고, 그 뒤로는 거의 그대로입니다. 하지만 다양성은 계속 줄어서, 가이던스 12에서는 12개 장면 모두 1보다 낮습니다. 수업에서 배운 그대로입니다. 그래서 SD 1.5 모드는 7.5를 씁니다.",
  },
  {
    title: "Q3 test data",
    en: "Question three is the main one: does the lecture context help? With an AI assistant, we wrote 42 lecture scenarios, 30 from this course. Here, the lecturer compares noise to ink spreading in water, then asks for the reverse with the same analogy. We saved the intended picture in git before generating.",
    ko: "세 번째가 가장 중요한 질문입니다. 강의 맥락이 도움이 될까요? AI 보조 도구와 함께 강의 시나리오 42개를 만들었고, 30개는 이 수업에서 가져왔습니다. 여기서 강사는 잡음을 물에 퍼지는 잉크에 비유한 다음, 같은 비유로 거꾸로 가는 과정을 보여 달라고 합니다. 강사가 뜻한 그림은 생성하기 전에 git에 저장해 두었습니다.",
  },
  {
    title: "Q3 setup",
    en: "Each request runs in two versions. A gets only the request. B also gets the current slide and the three sentences before the request, which stand in for the last ninety seconds. Then CLIP scores each picture against the intended scene, and a paired test compares A and B.",
    ko: "요청마다 두 가지로 돌렸습니다. A는 요청만 받고, B는 지금 장과 함께, 직전 90초 대신 요청 앞의 세 문장까지 받습니다. 그다음 그림이 정답 장면과 얼마나 가까운지 CLIP으로 재고, 짝지은 검정으로 A와 B를 비교합니다.",
  },
  {
    title: "Q3 result",
    en: "Most bars are above zero, and on average, B was 2.1 points closer, with a p-value of 0.005. The exam hall and the ink are the tallest bars, so a typical gain is a bit smaller, around 1.8. Without the context, the system asked 'which one?' seven times out of 42, but with it, not once.",
    ko: "대부분의 막대가 0보다 위에 있고, 평균으로 B가 2.1점 더 가까웠습니다. p값은 0.005입니다. 시험장과 잉크가 가장 긴 막대라서, 보통은 이보다 조금 작은 1.8점 정도입니다. 또 맥락이 없을 때는 42번 중 7번 '어떤 거요?'라고 되물었지만, 맥락이 있을 때는 한 번도 묻지 않았습니다.",
  },
  {
    title: "Still hard",
    en: "Still, two problems remain. First, the fast model draws fake text in about 9 of 34 images, and prompt rules didn't fix it. Second, CLIP is our only judge so far, so next we'll run a blind test with real people.",
    ko: "그래도 아직 두 가지 문제가 남았습니다. 첫째, 빠른 모델이 34장 중 9장 정도에 가짜 글자를 그렸고, 프롬프트 규칙으로도 고쳐지지 않았습니다. 둘째, 아직 평가는 CLIP 하나뿐이라서, 다음에는 사람이 직접 보는 블라인드 평가를 하려고 합니다.",
  },
  {
    title: "To sum up",
    en: "To sum up, you just say what the next slide should show, and with SD-Turbo, it's ready in under four seconds. The lecture context brings the picture closer to what you meant, but the image model is still the weak point. Thank you for listening.",
    ko: "정리하면, 다음 장에 보여 줄 것을 말하기만 하면 SD-Turbo로는 4초 안에 준비됩니다. 강의 맥락을 쓰면 그림이 뜻한 것에 더 가까워지지만, 아직 약한 부분은 이미지 모델입니다. 감사합니다.",
  },
  {
    t: "-", title: "Backup: prior work", backup: true,
    en: "(If asked about prior work.) Tools like ZeroPrep react to every sentence and show the result to the audience right away. NextSlide is different in three ways: it reacts only to clear requests, it shows the presenter first, and it picks the kind of slide instead of always making cards.",
    ko: "(이전 연구를 물으면 사용) ZeroPrep 같은 도구는 모든 문장에 반응해서 결과를 바로 청중에게 보여 줍니다. NextSlide는 세 가지가 다릅니다. 분명한 요청에만 반응하고, 발표자에게 먼저 보여 주고, 늘 카드를 만드는 대신 장의 종류를 고릅니다.",
  },
  {
    t: "-", title: "Backup: system numbers", backup: true,
    en: "(If asked about the detector, tests or speed.) The detector got 56 out of 60 test sentences right. It never missed a request, but it made one slide it shouldn't have, and three times it asked 'which topic?' when it didn't need to. We also have 112 automated backend tests. And over repeated runs, a slide with a picture took a median of 3.6 seconds with local SD-Turbo, and 16 seconds with the image API.",
    ko: "(감지기, 테스트, 속도를 물으면 사용) 감지기는 평가 문장 60개 중 56개를 맞혔습니다. 요청을 놓친 적은 없지만, 만들면 안 되는데 만든 경우가 한 번, 괜히 주제를 되물은 경우가 세 번 있었습니다. 자동 백엔드 테스트도 112개 있습니다. 그리고 반복해서 재 보니 그림이 있는 장은 로컬 SD-Turbo로 중앙값 3.6초, 이미지 API로 16초 걸렸습니다.",
  },
  {
    t: "-", title: "Backup: how it was measured", backup: true,
    en: "(If asked about the method.) The score is CLIP ViT-B/32 cosine similarity times 100, and this CLIP is a different model from the text encoders inside the generators. Questions one and two use 12 scenes with six seeds each. Times are medians on a laptop, an Apple M5 with 16 GB, without the first warm-up run. The confidence intervals come from resampling the scenes, and the Q3 test flips the sign of each pair's difference 20,000 times. One caveat is that SD-Turbo is based on SD 2.1, so its gain doesn't come from distillation alone. The experiments also found a real bug: prompts longer than 77 tokens lost their style words. That's fixed now.",
    ko: "(실험 방법을 물으면 사용) 점수는 CLIP ViT-B/32로 잰 코사인 유사도에 100을 곱한 값이고, 이 CLIP은 생성 모델 안의 텍스트 인코더와는 다른 모델입니다. 질문 1과 2는 장면 12개를 시드 여섯 개씩 그렸습니다. 시간은 노트북(Apple M5, 16GB)에서 잰 중앙값이고, 첫 번째 워밍업 실행은 뺐습니다. 신뢰구간은 장면을 다시 뽑는 방식으로 구했고, 질문 3의 검정은 짝 차이의 부호를 20,000번 뒤집었습니다. 한 가지 짚을 점은 SD-Turbo가 SD 2.1 기반이라 좋아진 것이 증류만의 효과는 아니라는 것입니다. 그리고 실험하다가 실제 버그도 찾았습니다. 77토큰을 넘는 프롬프트에서 화풍 문구가 잘렸는데, 지금은 고쳤습니다.",
  },
];

// 장별 예상 시간(초). 시연처럼 t 를 직접 적은 장은 그 값을, 나머지는 영어 대본을 분당 약 140단어로 읽고
// 장 전환에 4초를 더해 5초 단위로 반올림한다.
const WPS = 140 / 60;
function secondsOf(s) {
  if (s.t && s.t !== "-") { const [m, sec] = s.t.split(":").map(Number); return m * 60 + sec; }
  if (s.backup) return 0;
  return Math.round((s.en.split(/\s+/).length / WPS + 4) / 5) * 5;
}
const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
const koTime = (sec) => (sec % 60 ? `${Math.floor(sec / 60)}분 ${sec % 60}초` : `${sec / 60}분`);
const timeOf = (s) => (s.backup ? "-" : fmtTime(secondsOf(s)));

const DEMO = [
  {
    step: "1. Normal speech: nothing happens", time: "0:20",
    speak: "과적합은 모델이 학습 데이터에 지나치게 맞춰져서 새로운 데이터에는 잘 대응하지 못하는 현상입니다.",
    meaning: "Overfitting is when a model fits the training data too closely and fails on new data.",
    point_en: "Point at the live caption. \"I just explained overfitting in Korean. That's an explanation, not a request, so nothing happens.\"",
    point_ko: "자막을 가리키며: \"방금 한국어로 과적합을 설명했습니다. 요청이 아니라 설명이라서 아무 일도 일어나지 않습니다.\"",
  },
  {
    step: "2. Request: the text comes first", time: "0:40",
    speak: "다음 슬라이드에서는 과적합을 시험 문제를 외운 학생에 비유해서 설명하겠습니다.",
    meaning: "In the next slide, I'll explain overfitting with a student who memorized the exam questions.",
    point_en: "\"This time, I asked for a slide. I said, in the next slide, I'll explain overfitting with a student who memorized the exam questions. It's detected as a request, and the title and the points show up first in my preview. The audience screen hasn't changed yet.\"",
    point_ko: "\"이번에는 슬라이드를 요청했습니다. '다음 슬라이드에서는 과적합을 시험 문제를 외운 학생에 비유해서 설명하겠습니다'라고 했습니다. 요청으로 인식됐고, 제 미리보기에 제목과 본문이 먼저 뜹니다. 청중 화면은 아직 그대로입니다.\"",
  },
  {
    step: "3. Denoising preview, then advance", time: "0:30",
    speak: "(없음. 그림이 만들어지는 동안 영어로 계속 설명합니다.)",
    meaning: "",
    point_en: "\"For the demo, I'm using Stable Diffusion 1.5 so that you can see the steps, because SD-Turbo is too fast to see. This blurry picture is x-hat-zero, the model's guess at each step. Okay, it's ready, and when I move to it, the audience sees it too.\" Press the right arrow key.",
    point_ko: "\"시연에서는 단계가 보이도록 Stable Diffusion 1.5를 씁니다. SD-Turbo는 너무 빨라서 보이지 않기 때문입니다. 이 흐린 그림이 단계마다 모델이 추측한 x̂₀입니다. 이제 준비됐고, 넘기면 청중 화면에도 나타납니다.\" 오른쪽 방향키.",
  },
  {
    step: "4. Negation: ignored", time: "0:20",
    speak: "다음 슬라이드는 만들지 마세요.",
    meaning: "Don't make a next slide.",
    point_en: "\"This time, I said, don't make a next slide. That's a negation, so nothing is made.\"",
    point_ko: "\"이번에는 '다음 슬라이드는 만들지 마세요'라고 했습니다. 하지 말라는 말이라서 아무것도 만들지 않습니다.\"",
  },
];

const QA = [
  {
    q_en: "Isn't this just chaining APIs?", q_ko: "API를 이어 붙인 것 아닌가요?",
    a_en: "Two parts are our own work. The first is the condition design. The condition is built automatically from the lecture, and we measured its effect in X4, with a p-value of 0.005. The second is the image stage. It now runs on local diffusion models that we compared one setting at a time in X1 to X3, and we added the x-hat-zero denoising preview.",
    a_ko: "저희가 직접 한 부분은 두 가지입니다. 첫째는 조건 설계입니다. 강의에서 조건을 자동으로 만들고, 그 효과를 X4에서 측정했습니다(p=0.005). 둘째는 이미지 단계입니다. 로컬 확산 모델로 바꾸고 X1~X3에서 설정을 하나씩 바꿔 비교했으며, x̂₀ 디노이징 미리보기를 넣었습니다.",
  },
  {
    q_en: "Why rules instead of an LLM for detecting requests?", q_ko: "요청 감지를 왜 LLM이 아니라 규칙으로 하나요?",
    a_en: "Because of cost, speed, and false triggers. Calling an LLM for every sentence is slow and expensive, and a false trigger interrupts the lecture. The rules got 56 of 60 right on our test set, with no missed requests and one false slide. But we wrote that set ourselves, so the result may be optimistic.",
    a_ko: "비용, 속도, 오작동 때문입니다. 문장마다 LLM을 부르면 느리고 비싸며, 잘못 생성되면 강의가 끊깁니다. 규칙은 평가 세트 60개 중 56개를 맞혔고, 놓친 요청은 없었으며 잘못 만든 장이 1개였습니다. 다만 저희가 직접 쓴 평가 세트라 결과가 낙관적일 수 있습니다.",
  },
  {
    q_en: "What if the generated content is wrong?", q_ko: "생성된 내용이 틀리면 어떻게 하나요?",
    a_en: "The audience never sees a slide until I move to it. Before that, in the presenter preview, I can edit the title and the points, make the image again, or cancel the job.",
    a_ko: "제가 넘기기 전에는 청중이 새 장을 보지 못합니다. 그 전에 발표자 미리보기에서 제목과 본문을 고치거나, 그림을 다시 만들거나, 작업을 취소할 수 있습니다.",
  },
  {
    q_en: "How fast and how expensive is it?", q_ko: "속도와 비용은 어느 정도인가요?",
    a_en: "With local SD-Turbo, a slide with a picture took a median of 3.6 seconds from request to finished slide, and the image itself took about 0.7 seconds, over 8 runs. The planner LLM costs about 0.02 to 0.04 cents per slide, and local images are free. With the gpt-image-2 API, the median was 16 seconds over 4 runs, and each image cost about 0.45 cents.",
    a_ko: "로컬 SD-Turbo로 8번 재 보니 그림이 있는 장은 요청부터 완성까지 중앙값 3.6초, 그림만 약 0.7초였습니다. 기획 LLM 비용은 장당 약 $0.0002~0.0004이고 로컬 그림은 무료입니다. gpt-image-2 API로는 4번 재서 중앙값 16초였고, 그림 한 장에 약 $0.0045가 들었습니다.",
  },
  {
    q_en: "How does the denoising preview work?", q_ko: "디노이징 미리보기는 어떻게 동작하나요?",
    a_en: "At every step, the scheduler already computes x-hat-zero, the predicted clean image. It takes x_t, removes the predicted noise, and rescales it with alpha-bar, which is the formula from Lecture 17. We take that, turn the 4 latent channels into RGB with a fixed linear matrix, and send a small JPEG over WebSocket. So no VAE decoding is needed.",
    a_ko: "스케줄러는 매 스텝 x̂₀ = (x_t − √(1−ᾱ_t) ε̂) / √ᾱ_t 를 이미 계산합니다. 17강에서 배운 식입니다. 이 값을 가져와서 잠재 4채널을 고정 선형 행렬로 RGB로 바꾸고, 작은 JPEG로 WebSocket을 통해 보냅니다. 그래서 VAE 디코딩이 필요 없습니다.",
  },
  {
    q_en: "Can you trust the CLIP score?", q_ko: "CLIP 점수를 믿을 수 있나요?",
    a_en: "Not on its own. In X1, CLIP missed broken images, and our CLIP-based text detector failed validation. To reduce bias, we used a different CLIP model from the ones inside the generators, and a blind human evaluation is our next step.",
    a_ko: "단독으로는 아닙니다. X1에서 CLIP이 깨진 그림을 잡지 못했고, CLIP으로 글자를 판정하는 방법도 검증에서 실패했습니다. 편향을 줄이려고 생성 모델 안의 것과 다른 CLIP을 썼고, 다음 단계는 블라인드 사람 평가입니다.",
  },
  {
    q_en: "Is +2.1 a big difference?", q_ko: "+2.1은 큰 차이인가요?",
    a_en: "It's real, but moderate. On the same CLIP scale, raising guidance from 1 to 3 moved the score by about 3, and switching from SD 1.5 to SD-Turbo moved it by about 2. Also, the two examples I showed are the largest gains, and the median is 1.8.",
    a_ko: "분명하지만 크지는 않습니다. 같은 CLIP 척도에서 가이던스를 1에서 3으로 올리면 약 3점, SD 1.5에서 SD-Turbo로 바꾸면 약 2점이 움직였습니다. 또 보여 드린 두 예가 가장 큰 경우이고, 중앙값은 1.8입니다.",
  },
  {
    q_en: "Isn't “request only” a straw man?", q_ko: "‘요청만’ 조건은 너무 약한 비교 대상 아닌가요?",
    a_en: "Partly, yes. Most requests point back with words like “that analogy”, so A can't know the answer. But in the 9 scenarios without such words, B was still higher, by 3.3 on average and in 7 of 9, with a p-value of 0.04. Still, 9 is a small number.",
    a_ko: "일부는 맞습니다. 대부분의 요청이 ‘그 비유’처럼 앞을 가리켜서 A는 답을 알 수 없습니다. 하지만 그런 말이 없는 시나리오 9개에서도 B가 평균 3.3점 높았고 9개 중 7개에서 앞섰습니다(p=0.04). 다만 9개는 적은 수입니다.",
  },
  {
    q_en: "The test context was three clean sentences. Does it work on real speech?", q_ko: "시험한 맥락은 깔끔한 세 문장이었는데, 실제 강의 음성에서도 되나요?",
    a_en: "We haven't measured that yet. Real speech-to-text over 90 seconds has filler words and recognition errors, so testing with recorded lectures is our next step after the human evaluation.",
    a_ko: "아직 측정하지 않았습니다. 실제 90초 전사에는 군말과 인식 오류가 섞이기 때문에, 녹음한 강의로 시험하는 것이 사람 평가 다음 단계입니다.",
  },
  {
    q_en: "Who sees the x̂₀ preview if SD-Turbo finishes in 0.7 seconds?", q_ko: "SD-Turbo가 0.7초면 끝나는데 x̂₀ 미리보기는 누가 보나요?",
    a_en: "With SD-Turbo, almost nobody. The preview is meant for the SD 1.5 mode, which takes about 11 seconds, and that's why we use that mode in the demo. Otherwise, the local mode uses SD-Turbo.",
    a_ko: "SD-Turbo에서는 거의 보이지 않습니다. 미리보기는 약 11초 걸리는 SD 1.5 모드를 위한 것이고, 그래서 시연에서는 그 모드를 씁니다. 평소 로컬 모드에서는 SD-Turbo를 씁니다.",
  },
  {
    q_en: "Why sweep guidance if SD-Turbo uses none?", q_ko: "SD-Turbo는 가이던스를 쓰지 않는데 왜 가이던스 실험을 했나요?",
    a_en: "The SD 1.5 mode uses guidance 7.5, which is on the flat part of the curve. We also tried weak guidance on SD-Turbo to reduce the fake text, but it was 30 to 40 percent slower, the fake text stayed, and at 3 the colors became too strong. So SD-Turbo stays without guidance.",
    a_ko: "SD 1.5 모드는 가이던스 7.5를 쓰는데, 곡선이 평평해진 구간입니다. SD-Turbo에도 가짜 글자를 줄이려고 약한 가이던스를 켜 봤지만, 30~40% 느려졌고 가짜 글자는 그대로였으며, 3에서는 색이 너무 진해졌습니다. 그래서 SD-Turbo는 가이던스 없이 둡니다.",
  },
  {
    q_en: "Why use SD-Turbo instead of gpt-image-2?", q_ko: "왜 gpt-image-2 대신 SD-Turbo를 쓰나요?",
    a_en: "We support both, and one environment variable chooses between them. SD-Turbo makes a picture in under a second instead of about 13, so the whole slide is ready in about 3.5 seconds instead of 16. It also runs locally for free, and we can open up the sampling process. But it draws fake text in some images, so our default setting is still the image API.",
    a_ko: "둘 다 쓸 수 있고 환경변수 하나로 고릅니다. SD-Turbo는 그림이 13초 정도 대신 1초 안에 나와서 장 전체가 16초 대신 약 3.5초에 준비됩니다. 로컬에서 무료로 돌고, 샘플링 과정도 직접 다룰 수 있습니다. 다만 일부 그림에 가짜 글자가 생겨서, 지금 기본 설정은 아직 이미지 API입니다.",
  },
  {
    q_en: "Does it work for English lectures?", q_ko: "영어 강의에서도 되나요?",
    a_en: "Not yet. Speech recognition is set to Korean, and the detector rules are Korean phrases. The planner LLM can already write English slides, so the main work is adding English trigger phrases and switching the speech recognition language.",
    a_ko: "아직은 아닙니다. 음성 인식 언어가 한국어이고 감지 규칙도 한국어 표현입니다. 기획 LLM은 이미 영어 슬라이드를 쓸 수 있으므로, 영어 요청 표현을 추가하고 음성 인식 언어를 바꾸는 것이 주된 작업입니다.",
  },
];

// 노트에는 대사만 넣는다. 시연 단계별 대본은 script.md 와 해설서에만 둔다(발표자가 노트에서 뺀 것을 반영).
function notesFor(i) {
  const s = SCRIPT[i];
  return `${s.en}\n\n${s.ko}`;
}

// ───────────────────────── 덱 ─────────────────────────
// X4 시나리오별 B−A (CLIP 점수 차, 시드 6개 평균). 출처: eval/results/diffusion/x4_context_n42/summary.md (그림이 A와 B 모두 있는 28개, 2026-11-29 재실험)
const X4_DIFF = {
  L01: 2.59, L02: -0.65, L05: 2.91, L06: 10.91, L07: -0.93, L08: -2.96, L11: 1.23, L12: 2.07, L13: 5.87, L15: -1.19,
  L16: 3.71, L17: -3.43, L18: -0.96, L19: 2.91, L21: -1.6, L23: 2.97, L24: 4.03, L26: 9.72, L28: 5.02, L29: 3.55,
  L30: -0.64, S01: -0.42, S02: 0.35, S03: 2.22, S04: 0.42, S07: 1.51, S09: 11.68, S12: -1.44,
};

async function build() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pres.title = "NextSlide: Speak the Next Slide";
  pres.subject = "Generative AI final project";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const W = 13.333, M = 0.9, CW = W - 2 * M;

  // ── 레이아웃 ──
  const footer = (color) => [
    { text: { text: "NextSlide", options: { x: M, y: 6.95, w: 3, h: 0.25, fontFace: F.EB, fontSize: 9, color, margin: 0 } } },
  ];
  pres.defineSlideMaster({ title: "TITLE", background: { color: "FFFFFF" }, objects: [] });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: "FFFFFF" },
    objects: [
      ...footer(H.accent4),
      { placeholder: { options: { name: "title", type: "title", x: M, y: 0.85, w: CW, h: 0.85, fontFace: F.H, fontSize: 34, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: W - M - 0.6, y: 6.95, w: 0.6, h: 0.25, fontFace: F.B, fontSize: 9, color: H.accent4, align: "right", margin: 0 },
  });
  pres.defineSlideMaster({
    title: "STATEMENT",
    background: { color: "FFFFFF" },
    objects: [
      ...footer(H.accent4),
      { placeholder: { options: { name: "title", type: "title", x: M, y: 2.0, w: CW, h: 2.4, fontFace: F.H, fontSize: 40, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: W - M - 0.6, y: 6.95, w: 0.6, h: 0.25, fontFace: F.B, fontSize: 9, color: H.accent4, align: "right", margin: 0 },
  });
  pres.defineSlideMaster({
    title: "BLUE",
    background: { color: H.accent1 },
    objects: [
      ...footer("A9C1E3"),
      { placeholder: { options: { name: "title", type: "title", x: M, y: 0.85, w: CW, h: 1.1, fontFace: F.H, fontSize: 48, color: "FFFFFF", valign: "middle", align: "left", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: W - M - 0.6, y: 6.95, w: 0.6, h: 0.25, fontFace: F.B, fontSize: 9, color: "A9C1E3", align: "right", margin: 0 },
  });

  // ── 공통 요소 ──
  const T = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontFace: F.B, fontSize: 18, color: C.text1, valign: "top", ...o });
  // 실험 장과 부록에만 붙이는 작은 표시(예: "Q1 setup"). 대문자나 자간 벌리기는 쓰지 않는다.
  const tag = (s, t, color = C.accent1) => T(s, t, { x: M, y: 0.45, w: 9, h: 0.35, fontFace: F.EB, fontSize: 15, color, objectName: "Section tag" });
  const shadow = () => ({ type: "outer", color: "1E2430", blur: 12, offset: 3, angle: 90, opacity: 0.14 });
  const img = (s, file, x, y, w, h, alt, name, opt = {}) => {
    s.addImage({ path: A(file), x, y, w, h, altText: alt, objectName: name });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { type: "none" }, line: { color: H.accent6, width: 0.75 }, objectName: name + " frame", ...(opt.shadow ? { shadow: shadow() } : {}) });
  };
  const arrow = (s, x, y, w, color = H.accent4, width = 2) =>
    s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width, endArrowType: "triangle" }, objectName: "Arrow" });
  const xhat = (o = {}) => ({ text: "x̂₀", options: { fontFace: F.MATH, ...o } });
  const chartBase = () => ({
    showTitle: false, catAxisLabelColor: H.dk2, valAxisLabelColor: H.accent4, catAxisLabelFontSize: 13, valAxisLabelFontSize: 11,
    catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "EDF0F4", size: 0.75 }, catGridLine: { style: "none" },
    showLegend: false, showValue: true, dataLabelColor: H.dk1, dataLabelFontSize: 13, dataLabelFontFace: "+mj-lt",
    catAxisLineShow: true, catAxisLineColor: H.accent6, valAxisLineShow: false,
  });

  // 실험 설정 장: 논문의 실험 설정 표처럼 왼쪽에 항목, 오른쪽에 내용을 한 줄씩 적는다.
  // rows: [[항목, [[굵은 글, 이어지는 설명], ...]], ...]  설명은 앞의 쉼표나 괄호까지 포함해서 적는다.
  const setupRows = (s, rows, y0 = 2.05, lineH = 0.46, padH = 0.28) => {
    let y = y0;
    const rule = (yy, name) => s.addShape(pres.shapes.LINE, { x: M, y: yy, w: CW, h: 0, line: { color: H.accent6, width: 1 }, objectName: name });
    rows.forEach(([head, lines]) => {
      rule(y, head + " rule");
      T(s, head, { x: M, y: y + padH / 2, w: 2.3, h: lineH, fontFace: F.EB, fontSize: 18, color: C.accent1, valign: "middle" });
      lines.forEach(([b, l], i) =>
        T(s, [{ text: b, options: { fontFace: F.EB } }, ...(l ? [{ text: l, options: { fontFace: F.L, fontSize: 16, color: C.text2 } }] : [])],
          { x: M + 2.6, y: y + padH / 2 + i * lineH, w: CW - 2.6, h: lineH, fontSize: 19, valign: "middle" }));
      y += lines.length * lineH + padH;
    });
    rule(y, "Bottom rule");
    return y;
  };

  let n = 0;
  const S = (layout, section) => {
    const s = pres.addSlide({ masterName: layout, sectionTitle: section });
    s.addNotes(notesFor(n));
    n += 1;
    return s;
  };

  // 1. 표지
  pres.addSection({ title: "Opening" });
  {
    const s = S("TITLE", "Opening");
    s.addShape(pres.shapes.RECTANGLE, { x: 7.75, y: 0, w: W - 7.75, h: 7.5, fill: { color: H.accent5 }, line: { type: "none" }, objectName: "Right panel" });
    s.addText("NextSlide", { x: M, y: 2.1, w: 6.4, h: 1.25, fontFace: F.H, fontSize: 66, color: C.text1, margin: 0, valign: "middle", isTextBox: true, objectName: "Title" });
    T(s, [{ text: "Say what the next slide should show.", options: { breakLine: true } }, { text: "It appears while you keep talking." }],
      { x: M, y: 3.5, w: 6.3, h: 1.2, fontFace: F.L, fontSize: 22, color: C.text2, lineSpacingMultiple: 1.2 });
    if (TEAM) T(s, TEAM.title_lines.map((t, i, a) => ({ text: t, options: i < a.length - 1 ? { breakLine: true } : {} })),
      { x: M, y: 5.29, w: 6, h: 0.82, fontFace: F.EB, fontSize: 20, color: C.text1, valign: "top", objectName: "Team" });
    T(s, "Generative AI final project, Fall 2026", { x: M, y: 6.4, w: 6, h: 0.35, fontFace: F.B, fontSize: 14, color: C.text2 });
    const iw = 5.7, ih = iw * 9 / 16;
    img(s, "real_v2_illustration.jpg", 6.85, 2.05, iw, ih, "A slide made by NextSlide: a learning rate that is too large, shown as a hiker overshooting the valley", "Generated slide example", { shadow: true });
    T(s, "A slide NextSlide made", { x: 6.85, y: 2.05 + ih + 0.18, w: iw, h: 0.3, fontSize: 12, color: C.text2 });
  }

  // 2. 즉석 비유, 그런데 보여 줄 장이 없다
  pres.addSection({ title: "Problem" });
  {
    const s = S("CONTENT", "Problem");
    s.addText("A good analogy, but no slide for it", { placeholder: "title" });
    T(s, "“Overfitting is like a student who memorized old exam answers.”", { x: M, y: 1.95, w: CW, h: 0.55, fontFace: F.EB, fontSize: 22, color: C.text1, valign: "middle" });
    T(s, "An analogy that comes up in the middle of a lecture", { x: M, y: 2.55, w: CW, h: 0.35, fontFace: F.L, fontSize: 15, color: C.text2 });
    const bw = 2.7, bh = bw * 9 / 16, gap = 0.55, x0 = (W - 3 * bw - 2 * gap) / 2, y = 3.2;
    [["Slide 4", false], ["?", true], ["Slide 5", false]].forEach(([l, missing], i) => {
      const x = x0 + i * (bw + gap);
      if (missing) {
        s.addShape(pres.shapes.RECTANGLE, { x, y, w: bw, h: bh, fill: { color: "FFFFFF" }, line: { color: H.accent2, width: 2, dashType: "dash" }, objectName: "Missing slide" });
        T(s, l, { x, y, w: bw, h: bh, fontFace: F.H, fontSize: 52, color: C.accent2, align: "center", valign: "middle" });
      } else {
        s.addShape(pres.shapes.RECTANGLE, { x, y, w: bw, h: bh, fill: { color: H.lt2 }, line: { type: "none" }, objectName: l });
        T(s, l, { x, y, w: bw, h: bh, fontSize: 18, color: C.text2, align: "center", valign: "middle" });
      }
    });
    arrow(s, x0, y + bh + 0.35, 3 * bw + 2 * gap);
    T(s, "prepared before class", { x: x0, y: y + bh + 0.48, w: 4, h: 0.3, fontFace: F.L, fontSize: 14, color: C.text2 });
    T(s, "the analogy", { x: x0 + bw + gap, y: y + bh + 0.48, w: bw, h: 0.3, fontFace: F.EB, fontSize: 14, color: C.accent2, align: "center" });
    T(s, "Making one now means stopping the lecture.", { x: M, y: 5.85, w: CW, h: 0.5, fontSize: 22, align: "center" });
  }

  // 3. 그냥 말한다: 왼쪽에 한 말, 오른쪽에 만들어진 장
  pres.addSection({ title: "Idea" });
  {
    const s = S("CONTENT", "Idea");
    s.addText("Just say it, and the slide is made", { placeholder: "title" });
    const lw = 5.0;
    T(s, "Said in Korean", { x: M, y: 2.0, w: lw, h: 0.35, fontSize: 15, color: C.text2 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 2.45, w: lw, h: 2.2, rectRadius: 0.18, fill: { color: H.accent5 }, line: { type: "none" }, objectName: "What was said" });
    T(s, [{ text: "다음 슬라이드에서는", options: { breakLine: true } }, { text: "과적합을 시험 문제를", options: { breakLine: true } },
      { text: "외운 학생에 비유해서", options: { breakLine: true } }, { text: "설명하겠습니다." }],
      { x: M + 0.3, y: 2.45, w: lw - 0.6, h: 2.2, fontFace: F.EB, fontSize: 22, valign: "middle", lineSpacingMultiple: 1.3 });
    T(s, "“In the next slide, I'll explain overfitting with a student who memorized the exam questions.”",
      { x: M, y: 4.8, w: lw, h: 0.9, fontFace: F.L, fontSize: 15, color: C.text2 });
    arrow(s, M + lw + 0.15, 3.55, 0.5, H.accent4, 2);
    const ix = M + lw + 0.8, iw = W - M - ix, ih = iw * 9 / 16;
    T(s, "The slide it made", { x: ix, y: 2.0, w: iw, h: 0.35, fontSize: 15, color: C.text2 });
    img(s, "scene_overfit.jpg", ix, 2.45, iw, ih, "The slide NextSlide made: overfitting explained as a student who memorized exam questions, with a title, three points and a picture", "Generated slide", { shadow: true });
    T(s, "Real output from the real APIs. The slide text is in Korean.", { x: ix, y: 2.45 + ih + 0.15, w: iw, h: 0.3, fontSize: 12, color: C.text2 });
  }

  // 4. 세 단계
  pres.addSection({ title: "System" });
  {
    const s = S("CONTENT", "System");
    s.addText("It works in three steps", { placeholder: "title" });
    // 상자 세 개를 화살표로 잇는 단순한 흐름도. 가운데(판단)만 파랑으로 칠한다.
    const items = [
      ["1", "Listen", "My speech becomes text while I talk"],
      ["2", "Decide", "Did I ask for a slide? Rules check each sentence"],
      ["3", "Make", "An LLM writes the slide, an image model draws the picture"],
    ];
    const bw = 3.25, ga = (CW - 3 * bw) / 2, by = 2.35, bh = 2.6;
    items.forEach(([no, name, what], i) => {
      const x = M + i * (bw + ga), hi = i === 1;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: by, w: bw, h: bh, rectRadius: 0.15, fill: { color: hi ? H.accent1 : H.lt2 }, line: { type: "none" }, objectName: "Step " + no });
      T(s, [{ text: no + "  ", options: { color: hi ? "A9C1E3" : H.accent4 } }, { text: name }],
        { x: x + 0.35, y: by + 0.35, w: bw - 0.7, h: 0.6, fontFace: F.H, fontSize: 28, color: hi ? "FFFFFF" : C.text1 });
      T(s, what, { x: x + 0.35, y: by + 1.1, w: bw - 0.7, h: 1.2, fontSize: 18, color: hi ? "FFFFFF" : C.text1, lineSpacingMultiple: 1.15 });
      if (i < 2) arrow(s, x + bw + 0.12, by + bh / 2, ga - 0.24, H.accent4, 2);
    });
    T(s, "Korean speech-to-text, a rule-based detector, a planner LLM and a diffusion model (or an image API)",
      { x: M, y: 5.35, w: CW, h: 0.4, fontFace: F.L, fontSize: 15, color: C.text2 });
  }

  // 5. 분명한 요청에만
  {
    const s = S("CONTENT", "System");
    s.addText("It reacts only to clear requests", { placeholder: "title" });
    // 표처럼: 왼쪽에 한 말(번역), 오른쪽에 결과. 줄 사이는 얇은 선.
    const rows = [
      [true, "“In the next slide, show a decision-tree example.”", "slide made"],
      [false, "“Don't make the next slide.”", "ignored"],
      [false, "“If you say ‘next slide…’, it makes one.”", "ignored (a quote)"],
    ];
    const rx = 9.6;
    T(s, "What is said (translated from Korean)", { x: M, y: 2.05, w: 7, h: 0.35, fontSize: 14, color: C.text2 });
    T(s, "What happens", { x: rx, y: 2.05, w: W - M - rx, h: 0.35, fontSize: 14, color: C.text2 });
    rows.forEach(([ok, said, res], i) => {
      const y = 2.5 + i * 0.95;
      s.addShape(pres.shapes.LINE, { x: M, y, w: CW, h: 0, line: { color: H.accent6, width: 1 }, objectName: "Row rule " + (i + 1) });
      T(s, said, { x: M, y: y + 0.1, w: rx - M - 0.3, h: 0.75, fontSize: 21, valign: "middle", color: ok ? C.text1 : C.text2 });
      T(s, res, { x: rx, y: y + 0.1, w: W - M - rx, h: 0.75, fontFace: F.EB, fontSize: 20, valign: "middle", color: ok ? C.accent1 : H.accent4 });
    });
    s.addShape(pres.shapes.LINE, { x: M, y: 2.5 + 3 * 0.95, w: CW, h: 0, line: { color: H.accent6, width: 1 }, objectName: "Row rule end" });
    T(s, "On 60 test sentences it was right 56 times and never missed a real request.",
      { x: M, y: 5.85, w: CW, h: 0.4, fontFace: F.L, fontSize: 16, color: C.text2 });
  }

  // 6. 직전에 한 말
  {
    const s = S("CONTENT", "System");
    s.addText("It also listens to what you said before", { placeholder: "title" });
    T(s, "From one of our test scenarios, a history lesson (translated)", { x: 2.6, y: 1.9, w: 9, h: 0.35, fontSize: 14, color: C.text2 });
    const said = [
      "Joseon's civil service exam selected government officials.",
      "Today we're following a scholar on his way to Hanyang to take it.",
      "After walking for days, the scholar arrives in Hanyang.",
    ];
    said.forEach((t, i) => {
      const y = 2.4 + i * 0.72;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 2.6, y, w: 8.2, h: 0.58, rectRadius: 0.12, fill: { color: H.lt2 }, line: { type: "none" }, objectName: "Earlier speech " + (i + 1) });
      T(s, t, { x: 2.85, y, w: 7.8, h: 0.58, fontFace: F.L, fontSize: 17, color: C.text2, valign: "middle" });
    });
    // 직전 90초 묶음 표시
    s.addShape(pres.shapes.LEFT_BRACE, { x: 2.2, y: 2.4, w: 0.25, h: 2.02, fill: { type: "none" }, line: { color: H.accent4, width: 1.25 }, objectName: "Last 90 s brace" });
    T(s, [{ text: "last 90 s", options: { breakLine: true } }, { text: "+ current slide", options: { fontSize: 12, fontFace: F.B } }],
      { x: M - 0.35, y: 3.0, w: 1.5, h: 0.75, fontSize: 16, fontFace: F.H, color: C.text2, align: "right" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 2.6, y: 4.75, w: 8.2, h: 0.8, rectRadius: 0.14, fill: { color: H.accent1 }, line: { type: "none" }, objectName: "The request" });
    T(s, "“In the next slide, show the exam hall scene.”", { x: 2.85, y: 4.75, w: 7.8, h: 0.8, fontFace: F.EB, fontSize: 21, color: "FFFFFF", valign: "middle" });
    T(s, "the request", { x: M - 0.35, y: 4.95, w: 1.5, h: 0.4, fontSize: 16, fontFace: F.H, color: C.accent1, align: "right" });
  }

  // 7. 같은 요청, 다른 그림
  {
    const s = S("CONTENT", "System");
    s.addText("Same request, different picture", { placeholder: "title" });
    const g = 0.45, iw = (CW - g) / 2, ih = iw * 9 / 16, y = 2.45;
    T(s, "Request only", { x: M, y: 1.95, w: iw, h: 0.4, fontFace: F.H, fontSize: 18, color: C.text2 });
    T(s, "With the lecture before it", { x: M + iw + g, y: 1.95, w: iw, h: 0.4, fontFace: F.H, fontSize: 18, color: C.accent1 });
    img(s, "s09_request_only.jpg", M, y, iw, ih, "Image from the request only: a modern classroom", "Request only image");
    img(s, "s09_with_context.jpg", M + iw + g, y, iw, ih, "Image with the lecture context: a Joseon-era civil service exam ground", "With context image");
    s.addShape(pres.shapes.RECTANGLE, { x: M + iw + g, y, w: iw, h: ih, fill: { type: "none" }, line: { color: H.accent1, width: 3 }, objectName: "Highlight frame" });
    T(s, "a modern classroom", { x: M, y: y + ih + 0.2, w: iw, h: 0.4, fontSize: 19, color: C.text2 });
    T(s, "the Joseon-era exam the teacher meant", { x: M + iw + g, y: y + ih + 0.2, w: iw, h: 0.4, fontFace: F.EB, fontSize: 19, color: C.accent1 });
  }

  // 8. 그림이 필요할 때만
  {
    const s = S("CONTENT", "System");
    s.addText("A picture only when a picture helps", { placeholder: "title" });
    T(s, "Image models still get text and numbers wrong (Lecture 17), so the kind of slide is chosen first.", { x: M, y: 1.85, w: CW, h: 0.45, fontFace: F.L, fontSize: 18, color: C.text2 });
    const shots = [["real_v2_illustration.jpg", "Illustration", "image model"], ["real_v2_equation_gd.jpg", "Equation", "KaTeX"], ["real_v4_comparison.jpg", "Comparison", "fixed layout"]];
    const g = 0.4, iw = (CW - 2 * g) / 3, ih = iw * 9 / 16, y = 2.75;
    shots.forEach((sh, i) => {
      const x = M + i * (iw + g);
      img(s, sh[0], x, y, iw, ih, sh[1] + " slide made by NextSlide", sh[1] + " example");
      T(s, [{ text: sh[1], options: { fontFace: F.H, fontSize: 20, breakLine: true } }, { text: sh[2], options: { fontFace: F.L, fontSize: 15, color: C.text2 } }],
        { x, y: y + ih + 0.2, w: iw, h: 0.8 });
    });
  }

  // 9. 확산 모델이 그리는 과정 (시연에서 볼 x̂₀ 미리보기를 먼저 설명)
  {
    const s = S("CONTENT", "System");
    s.addText("Watch the diffusion model draw", { placeholder: "title" });
    T(s, "The overfitting analogy, the same one I will ask for in the demo.",
      { x: M, y: 1.78, w: CW, h: 0.35, fontFace: F.L, fontSize: 16, color: C.text2 });
    // 그림 4칸: 실제 생성에서 가로챈 x̂₀ 미리보기(1, 3, 6단계, 시스템과 같은 잠재→RGB 근사)와 최종 그림. 칸 640px, 간격 24px.
    const sw = CW, sh = sw * 360 / 2632, y = 2.3;
    s.addImage({ path: A("denoise_strip.jpg"), x: M, y, w: sw, h: sh, altText: "The model's guess of the final image at steps 1, 3 and 6 of 25, and the final image: a student with stacks of exam papers", objectName: "Denoising strip" });
    const pw = sw * 664 / 2632;
    ["step 1 of 25", "step 3", "step 6", "final image"].forEach((l, i) =>
      T(s, l, { x: M + i * pw, y: y + sh + 0.15, w: pw - 0.1, h: 0.35, fontFace: F.EB, fontSize: 16, color: i === 3 ? C.accent1 : C.text2, align: "center" }));
    arrow(s, M, y + sh + 0.7, sw);
    T(s, [{ text: "At each step the model predicts the final image, " }, xhat(), { text: ", and the preview shows it." }],
      { x: M, y: 4.85, w: CW, h: 0.5, fontSize: 20, align: "center" });
    const m = (t, o = {}) => ({ text: t, options: { fontFace: F.MATH, ...o } });
    T(s, [m("x̂₀ = ( x"), m("t", { subscript: true }), m(" − √(1 − ᾱ"), m("t", { subscript: true }), m(") ε̂ ) / √ᾱ"), m("t", { subscript: true }),
      { text: "      from Lecture 17, “Estimate clean image”", options: { fontFace: F.L, fontSize: 14, color: C.text2 } }],
      { x: M, y: 5.45, w: CW, h: 0.45, fontSize: 18, color: C.text1, align: "center", valign: "middle" });
    T(s, "Stable Diffusion 1.5 with DDIM, 25 steps, about 11 s on a laptop. All four frames come from one real run.", { x: M, y: 6.1, w: CW, h: 0.35, fontFace: F.L, fontSize: 14, color: C.text2, align: "center" });
  }

  // 10. 시연
  {
    const s = S("BLUE", "System");
    s.addText("Live demo", { placeholder: "title" });
    T(s, "Watch for four things", { x: M, y: 2.0, w: 8, h: 0.4, fontFace: F.L, fontSize: 20, color: "D6E2F3" });
    // 왼쪽: 내가 하는 것, 오른쪽: 기대하는 결과
    const rows = [
      ["I explain something", "nothing happens"],
      ["I ask for a slide", "the text appears first"],
      ["The picture forms step by step", ""],
      ["I say “don't make it”", "nothing happens"],
    ];
    rows.forEach(([act, res], i) => {
      const y = 2.75 + i * 0.85;
      T(s, String(i + 1), { x: M, y, w: 0.5, h: 0.64, fontFace: F.H, fontSize: 26, color: "A9C1E3", valign: "middle" });
      T(s, act, { x: M + 0.6, y, w: 6.2, h: 0.64, fontFace: F.EB, fontSize: 26, color: "FFFFFF", valign: "middle" });
      if (res) T(s, res, { x: 7.45, y, w: W - M - 7.45, h: 0.64, fontFace: F.L, fontSize: 24, color: "D6E2F3", valign: "middle" });
    });
    T(s, "I'll speak in Korean and translate as I go.", { x: M, y: 6.25, w: CW, h: 0.35, fontFace: F.L, fontSize: 14, color: "D6E2F3" });
  }

  // 11. Q1 실험 설정 (실험 세 개 소개를 겸함)
  pres.addSection({ title: "Experiments" });
  {
    const s = S("CONTENT", "Experiments");
    tag(s, "Q1 setup: Is it fast enough for a live lecture?");
    s.addText("Two models draw the same 12 lecture scenes", { placeholder: "title" });
    setupRows(s, [
      ["Models", [["Stable Diffusion 1.5", ", 25 DDIM steps, guidance 7.5"], ["SD-Turbo", ", a distilled model that needs only 2 steps"]]],
      ["Data", [["12 lecture scenes we wrote", " (overfitting, GAN, attention and so on)"], ["6 seeds per scene", ", so 72 images per model at 768 × 432"]]],
      ["Measured", [["Seconds per image", ", median of 72 on a laptop (Apple M5, 16 GB)"], ["CLIP score", ", how well the picture matches the scene sentence"]]],
    ]);
    T(s, "Only the model changes. The scenes, seeds and image size are the same for both.", { x: M, y: 5.95, w: CW, h: 0.4, fontFace: F.L, fontSize: 16, color: C.text2 });
  }

  // 12. Q1 속도
  {
    const s = S("CONTENT", "Experiments");
    tag(s, "Q1 result");
    s.addText("SD-Turbo makes a picture in under a second", { placeholder: "title" });
    s.addChart(pres.charts.BAR, [{ name: "Seconds per image", labels: ["Stable Diffusion 1.5 (25 steps)", "SD-Turbo (2 steps)"], values: [11.1, 0.66] }], {
      x: M, y: 2.2, w: 7.4, h: 3.1, ...chartBase(), barDir: "bar",
      chartColors: [H.accent4, H.accent1], dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0#\" s\"", dataLabelFontSize: 18,
      valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 14, valGridLine: { style: "none" }, barGapWidthPct: 45, catAxisOrientation: "maxMin", catAxisLabelFontSize: 14,
      objectName: "Seconds per image",
    });
    T(s, "seconds per image on a laptop", { x: M, y: 5.35, w: 7.4, h: 0.3, fontFace: F.L, fontSize: 13, color: C.text2, align: "center" });
    T(s, "17×", { x: 8.9, y: 2.2, w: 3.6, h: 1.3, fontFace: F.H, fontSize: 80, color: C.accent1, valign: "middle" });
    T(s, [{ text: "faster, with 2 U-Net", options: { breakLine: true } }, { text: "passes instead of 50" }], { x: 8.9, y: 3.55, w: 3.6, h: 0.9, fontSize: 20 });
    T(s, [{ text: "The CLIP score went up too,", options: { fontFace: F.L, color: C.text2, breakLine: true } }, { text: "26.0 vs 28.2", options: { fontFace: F.EB, breakLine: true } }, { text: "higher in 11 of 12 scenes", options: { fontFace: F.L, color: C.text2 } }],
      { x: 8.9, y: 4.6, w: 3.6, h: 1.0, fontSize: 15, lineSpacingMultiple: 1.15 });
    T(s, "Whole slide with a picture: median 16 s with the image API, 3.6 s with SD-Turbo (4 and 8 runs)", { x: M, y: 6.0, w: CW, h: 0.4, fontFace: F.L, fontSize: 16, color: C.text2 });
  }

  // 13. Q2 실험 설정
  {
    const s = S("CONTENT", "Experiments");
    tag(s, "Q2 setup: What does guidance change?");
    s.addText("Change only the guidance scale", { placeholder: "title" });
    setupRows(s, [
      ["Model", [["Stable Diffusion 1.5", ", 25 DDIM steps"]]],
      ["Data", [["The same 12 scenes and 6 seeds", " as in Q1"]]],
      ["Changed", [["Guidance scale 1, 3, 5, 7.5 and 12", " (classifier-free guidance)"]]],
      ["Measured", [["CLIP score", ", how well the picture matches the scene sentence"], ["Variety", ", how different the 6 pictures of a scene are (1 − cosine, 15 pairs)"]]],
    ]);
    T(s, [{ text: "Expected from Lecture 17: ", options: { fontFace: F.EB, color: C.text1 } }, { text: "stronger guidance follows the condition more, but variety drops." }],
      { x: M, y: 5.95, w: CW, h: 0.4, fontFace: F.L, fontSize: 16, color: C.text2 });
  }

  // 14. Q2 그림
  {
    const s = S("CONTENT", "Experiments");
    tag(s, "Q2 results");
    s.addText("Higher guidance follows the prompt more", { placeholder: "title" });
    const g = 0.25, iw = (CW - 3 * g) / 4, ih = iw * 9 / 16, y = 2.35;
    [["cfg_1.jpg", "1"], ["cfg_3.jpg", "3"], ["cfg_7_5.jpg", "7.5"], ["cfg_12.jpg", "12"]].forEach(([f, l], i) => {
      const x = M + i * (iw + g);
      img(s, f, x, y, iw, ih, "Stable Diffusion 1.5 image of a hiker walking down a foggy valley at guidance scale " + l, "Guidance " + l);
      T(s, l, { x, y: y + ih + 0.15, w: iw, h: 0.5, fontFace: F.H, fontSize: 26, color: i >= 2 ? C.accent1 : C.text2, align: "center" });
    });
    arrow(s, M, y + ih + 0.85, CW);
    T(s, "guidance scale", { x: M, y: y + ih + 0.95, w: CW, h: 0.3, fontFace: F.L, fontSize: 14, color: C.text2, align: "right" });
    T(s, "One of the 12 scenes: “A hiker walking down a foggy mountain valley step by step…”, seed 0 in all four", { x: M, y: 5.65, w: CW, h: 0.35, fontFace: F.L, fontSize: 15, color: C.text2 });
  }

  // 15. Q2 트레이드오프와 시스템 설정(X5)
  {
    const s = S("CONTENT", "Experiments");
    tag(s, "Q2 results");
    s.addText("But the pictures become less varied", { placeholder: "title" });
    const labels = ["1", "3", "5", "7.5", "12"];
    const line = (min, max, fmt, color) => ({
      ...chartBase(), chartColors: [color], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 9,
      dataLabelPosition: "t", dataLabelFontSize: 12, valAxisMinVal: min, valAxisMaxVal: max, dataLabelFormatCode: fmt, valAxisLabelFormatCode: fmt,
      valAxisHidden: true, valGridLine: { style: "none" }, catAxisLabelFontSize: 13,
    });
    const cw = (CW - 0.6) / 2;
    T(s, "CLIP score", { x: M, y: 1.95, w: cw, h: 0.4, fontFace: F.H, fontSize: 20, color: C.accent1 });
    T(s, "match with the scene rises, then levels off", { x: M, y: 2.35, w: cw, h: 0.35, fontFace: F.L, fontSize: 15, color: C.text2 });
    T(s, "Variety", { x: M + cw + 0.6, y: 1.95, w: cw, h: 0.4, fontFace: F.H, fontSize: 20, color: C.accent2 });
    T(s, "pictures of the same scene become more alike", { x: M + cw + 0.6, y: 2.35, w: cw, h: 0.35, fontFace: F.L, fontSize: 15, color: C.text2 });
    s.addChart(pres.charts.LINE, [{ name: "Prompt match (CLIP)", labels, values: [23.0, 25.8, 26.3, 26.0, 26.2] }],
      { x: M, y: 2.8, w: cw, h: 2.55, ...line(21, 28, "0.0", H.accent1), objectName: "Guidance vs prompt match" });
    s.addChart(pres.charts.LINE, [{ name: "Variety (1 - cosine)", labels, values: [0.244, 0.223, 0.194, 0.172, 0.157] }],
      { x: M + cw + 0.6, y: 2.8, w: cw, h: 2.55, ...line(0.12, 0.27, "0.00", H.accent2), objectName: "Guidance vs variety" });
    T(s, [{ text: "In the system: ", options: { fontFace: F.EB, color: C.text1 } }, { text: "the SD 1.5 mode uses 7.5. Weak guidance on SD-Turbo was 30–40% slower and left the fake text, so it stays off." }],
      { x: M, y: 5.45, w: CW, h: 0.7, fontFace: F.L, fontSize: 16, color: C.text2, valign: "middle" });
    T(s, "Guidance scale on the x-axis. Averages over 12 scenes and 6 seeds. CLIP measures prompt match, not quality.", { x: M, y: 6.3, w: CW, h: 0.3, fontFace: F.L, fontSize: 13, color: C.text2 });
  }

  // 16. Q3 시험 데이터
  {
    const s = S("CONTENT", "Experiments");
    tag(s, "Q3 setup: Does the lecture context help?");
    s.addText("42 lecture scenarios as test data", { placeholder: "title" });
    // 왼쪽: 시나리오 한 개의 구성(L06, 이 수업 '확산 모델 I' 강의 기반, 한국어를 번역)
    const cx = M, cw = 8.0, cy = 2.35;
    T(s, "One scenario, from the lecture “Diffusion Models I” (translated)", { x: cx, y: 1.92, w: cw, h: 0.35, fontSize: 14, color: C.text2 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: cy, w: cw, h: 3.9, rectRadius: 0.15, fill: { color: H.lt2 }, line: { type: "none" }, objectName: "Scenario card" });
    const lx = cx + 0.3, vx = cx + 2.05, vw = cw - 2.3;
    const label = (t, y, h) => T(s, t, { x: lx, y, w: 1.7, h, fontFace: F.EB, fontSize: 14, color: C.text2, valign: "middle" });
    label("Said before", 2.5, 1.15);
    T(s, [{ text: "“The forward process adds noise bit by bit.”", options: { breakLine: true } }, { text: "“It's like ink spreading in water until it's even.”", options: { breakLine: true } }, { text: "“By the end, the original shape can't be seen at all.”" }],
      { x: vx, y: 2.5, w: vw, h: 1.15, fontFace: F.L, fontSize: 15, color: C.text1, valign: "middle", lineSpacingMultiple: 1.2 });
    label("Current slide", 3.75, 0.5);
    T(s, "Forward: adding noise", { x: vx, y: 3.75, w: vw, h: 0.5, fontSize: 16, valign: "middle" });
    label("Request", 4.4, 0.7);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: vx - 0.15, y: 4.4, w: vw + 0.15, h: 0.7, rectRadius: 0.12, fill: { color: H.accent1 }, line: { type: "none" }, objectName: "The request" });
    T(s, "“Show the reverse process with the same analogy.”", { x: vx, y: 4.4, w: vw - 0.1, h: 0.7, fontFace: F.EB, fontSize: 14, color: "FFFFFF", valign: "middle" });
    label("Intended scene", 5.25, 0.85);
    T(s, [{ text: "spread-out ink gathering back into one drop", options: { fontFace: F.EB, color: C.accent1, breakLine: true } }, { text: "written and committed to git before generating", options: { fontFace: F.L, fontSize: 13, color: C.text2 } }],
      { x: vx, y: 5.25, w: vw, h: 0.85, fontSize: 16, valign: "middle" });
    // 오른쪽: 데이터 구성
    const rx = 9.5, rw = W - M - rx;
    [["30", "based on this course's lectures", C.accent1], ["12", "from other classes, such as history, biology and intro ML", C.text2]].forEach(([k, v, col], i) => {
      const y = 2.3 + i * 1.95;
      T(s, k, { x: rx, y, w: rw, h: 0.95, fontFace: F.H, fontSize: 60, color: col, valign: "middle" });
      T(s, v, { x: rx, y: y + 1.0, w: rw, h: 0.95, fontSize: 16, color: C.text1, valign: "top" });
    });
  }

  // 17. Q3 실험 설계 (A/B)
  {
    const s = S("CONTENT", "Experiments");
    tag(s, "Q3 setup");
    s.addText("A and B differ only in the lecture context", { placeholder: "title" });
    const box = (x, y, w, h, fill, lines, name, color = C.text1) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, objectName: name });
      T(s, lines, { x: x + 0.2, y, w: w - 0.4, h, fontSize: 18, valign: "middle", align: "center", color });
    };
    box(M, 2.55, 2.3, 1.05, H.lt2, [{ text: "the same", options: { breakLine: true } }, { text: "request" }], "Same request");
    box(3.95, 1.95, 4.4, 0.85, H.lt2, [{ text: "A  ", options: { fontFace: F.H } }, { text: "request only" }], "Condition A", C.text2);
    box(3.95, 3.35, 4.4, 0.85, H.accent1, [{ text: "B  ", options: { fontFace: F.H } }, { text: "+ 3 earlier sentences", options: { breakLine: true } }, { text: "+ the current slide" }], "Condition B", "FFFFFF");
    s.addShape(pres.shapes.LINE, { x: M + 2.4, y: 2.375, w: 0.55, h: 0.7, flipV: true, line: { color: H.accent4, width: 1.5, endArrowType: "triangle" }, objectName: "Arrow to A" });
    s.addShape(pres.shapes.LINE, { x: M + 2.4, y: 3.075, w: 0.55, h: 0.7, line: { color: H.accent4, width: 1.5, endArrowType: "triangle" }, objectName: "Arrow to B" });
    box(9.35, 1.95, W - M - 9.35, 2.25, H.accent5, [{ text: "CLIP similarity to the intended scene", options: { fontFace: F.EB, breakLine: true } }, { text: "for every picture", options: { fontFace: F.L, fontSize: 14, color: C.text2 } }], "Score");
    arrow(s, 8.45, 2.375, 0.8); arrow(s, 8.45, 3.775, 0.8);
    setupRows(s, [
      ["Planner LLM", [["gpt-6-luna (API)", ", the same instructions for A and B"]]],
      ["Image model", [["SD-Turbo, 2 steps", ", seeds 0 to 5 for both"]]],
      ["Test", [["Paired permutation test", " on B − A per scenario, 20,000 sign flips"]]],
    ], 4.6, 0.44, 0.22);
  }

  // 18. Q3 결과 (되묻기 7번 대 0번 포함)
  {
    const s = S("CONTENT", "Experiments");
    tag(s, "Q3 results");
    s.addText("The pictures got closer to the intended scene", { placeholder: "title" });
    T(s, "+2.1", { x: M, y: 2.2, w: 4.0, h: 1.4, fontFace: F.H, fontSize: 88, color: C.accent1, valign: "middle" });
    T(s, [{ text: "CLIP points closer", options: { breakLine: true } }, { text: "on average" }], { x: M, y: 3.7, w: 4.0, h: 0.9, fontSize: 22 });
    T(s, "p = 0.005 (paired permutation test)", { x: M, y: 4.75, w: 4.0, h: 0.35, fontFace: F.L, fontSize: 15, color: C.text2 });
    // 되묻기(needs_clarification): 맥락 없음 42개 중 7번, 맥락 있음 0번. 따로 한 장을 두지 않고 한 줄로 적는다.
    s.addShape(pres.shapes.LINE, { x: M, y: 5.3, w: 4.0, h: 0, line: { color: H.accent6, width: 1 }, objectName: "Divider" });
    T(s, [{ text: "It stopped asking “which one?”", options: { fontFace: F.EB, breakLine: true } }, { text: "7 of 42 times without the context, never with it", options: { fontFace: F.L, fontSize: 15, color: C.text2 } }],
      { x: M, y: 5.4, w: 4.2, h: 0.95, fontSize: 17, valign: "top" });
    const ids = Object.keys(X4_DIFF).sort((a, b) => X4_DIFF[b] - X4_DIFF[a]);
    s.addChart(pres.charts.BAR, [{ name: "B minus A", labels: ids, values: ids.map((k) => X4_DIFF[k]) }], {
      x: 5.4, y: 2.0, w: W - M - 5.4, h: 3.9, ...chartBase(), barDir: "col",
      chartColors: [H.accent1], invertedColors: [H.accent4], showValue: false, catAxisHidden: true,
      valAxisMinVal: -6, valAxisMaxVal: 12, valAxisMajorUnit: 3, valAxisLabelFormatCode: "+0;-0;0", barGapWidthPct: 35,
      objectName: "Per-scenario difference",
    });
    T(s, "Each bar is one scenario (B − A). 28 scenarios had a picture in both.", { x: 5.4, y: 5.95, w: W - M - 5.4, h: 0.35, fontFace: F.L, fontSize: 14, color: C.text2, align: "center" });
  }

  // 19. 한계
  pres.addSection({ title: "Closing" });
  {
    const s = S("CONTENT", "Closing");
    s.addText("The fast model still draws fake text", { placeholder: "title" });
    const iw = 6.3, ih = iw * 9 / 16;
    img(s, "fake_text.jpg", M, 2.05, iw, ih, "SD-Turbo image with fake text: the lines on the papers look like writing but are meaningless", "Fake text example");
    const rx = 7.75, rw = W - M - rx;
    T(s, "About 9 of 34", { x: rx, y: 2.05, w: rw, h: 0.9, fontFace: F.H, fontSize: 40, color: C.accent2, valign: "middle" });
    T(s, "images had fake text, and rules in the prompt didn't fix it.", { x: rx, y: 3.0, w: rw, h: 0.75, fontSize: 18 });
    T(s, "Next step", { x: rx, y: 4.2, w: rw, h: 0.35, fontFace: F.EB, fontSize: 16, color: C.accent1 });
    T(s, "A blind evaluation by people. So far CLIP is our only judge.", { x: rx, y: 4.6, w: rw, h: 0.8, fontSize: 18 });
  }

  // 20. 정리
  {
    const s = S("BLUE", "Closing");
    s.addText([{ text: "Say it, and the next slide is ready", options: { fontSize: 40 } }], { placeholder: "title" });
    T(s, [
      { text: "The lecture itself is a good condition for the picture.", options: { breakLine: true } },
      { text: "The weak spot is still the image model." },
    ], { x: M, y: 2.35, w: CW, h: 1.2, fontFace: F.L, fontSize: 22, color: "E4ECF7", lineSpacingMultiple: 1.35 });
    T(s, "Thank you. Any questions?", { x: M, y: 4.9, w: CW, h: 0.9, fontFace: F.H, fontSize: 40, color: "FFFFFF", valign: "middle" });
  }

  // 부록 1: 기존 도구 비교
  pres.addSection({ title: "Backup" });
  {
    const s = S("CONTENT", "Backup");
    tag(s, "Backup", H.accent4);
    s.addText("Compared with live-staging tools", { placeholder: "title" });
    const hdr = (t, hi) => ({ text: t, options: { fontFace: F.EB, color: hi ? "FFFFFF" : C.text1, fill: { color: hi ? H.accent1 : H.lt2 } } });
    const hi = (t) => ({ text: t, options: { fontFace: F.EB, color: C.accent1 } });
    const lab = (t) => ({ text: t, options: { fontFace: F.EB } });
    s.addTable([
      [hdr(""), hdr("Live-staging tools (e.g. ZeroPrep)"), hdr("NextSlide", true)],
      [lab("What triggers a slide"), "A realtime model interprets every utterance", hi("Only explicit requests")],
      [lab("Who sees it first"), "The audience, immediately", hi("The presenter")],
      [lab("Slide forms"), "Cards, metrics, diagrams", hi("Illustration, equation, comparison, table, chart")],
      [lab("Context used"), "Not documented", hi("Request + last 90 s + current slide")],
    ], {
      x: M, y: 2.0, w: CW, colW: [2.8, 4.3, CW - 7.1], fontFace: F.B, fontSize: 15, color: C.text1,
      border: { type: "solid", pt: 0.75, color: H.accent6 }, valign: "middle", rowH: [0.55, 0.75, 0.75, 0.75, 0.75], margin: 0.12,
      objectName: "Prior work comparison",
    });
    T(s, "ZeroPrep: github.com/ramsrigouthamg/zeroprep (README and app code read on 2026-11-05)", { x: M, y: 6.0, w: CW, h: 0.3, fontFace: F.L, fontSize: 12, color: C.text2 });
  }

  // 부록 2: 시스템 수치
  {
    const s = S("CONTENT", "Backup");
    tag(s, "Backup", H.accent4);
    s.addText("System numbers", { placeholder: "title" });
    T(s, "56 / 60", { x: M, y: 1.95, w: 3, h: 0.9, fontFace: F.H, fontSize: 44, color: C.accent1, valign: "middle" });
    T(s, [{ text: "detector test sentences right", options: { breakLine: true, fontFace: F.EB } }, { text: "0 missed, 1 false slide, 3 needless “which topic?” questions. Our own test set.", options: { fontFace: F.L, fontSize: 14, color: C.text2 } }],
      { x: M + 3.0, y: 1.95, w: CW - 3.0, h: 0.9, fontSize: 18, valign: "middle" });
    T(s, "112", { x: M, y: 3.0, w: 3, h: 0.9, fontFace: F.H, fontSize: 44, color: C.accent1, valign: "middle" });
    T(s, [{ text: "automated backend tests", options: { breakLine: true, fontFace: F.EB } }, { text: "mock providers, no API calls", options: { fontFace: F.L, fontSize: 14, color: C.text2 } }],
      { x: M + 3.0, y: 3.0, w: CW - 3.0, h: 0.9, fontSize: 18, valign: "middle" });
    const hdr = (t) => ({ text: t, options: { fontFace: F.EB, fill: { color: H.lt2 } } });
    s.addTable([
      [hdr("Picture slides, median"), hdr("Text ready"), hdr("Image"), hdr("Slide ready")],
      [{ text: "Local SD-Turbo (8 runs)", options: { fontFace: F.EB } }, "2.9 s", "0.7 s", { text: "3.6 s", options: { fontFace: F.EB, color: C.accent1 } }],
      [{ text: "gpt-image-2 API (4 runs)", options: { fontFace: F.EB } }, "3.0 s", "13.5 s", { text: "16.3 s", options: { fontFace: F.EB } }],
    ], {
      x: M, y: 4.25, w: CW, colW: [4.3, 2.4, 2.4, CW - 9.1], fontFace: F.B, fontSize: 15, color: C.text1,
      border: { type: "solid", pt: 0.75, color: H.accent6 }, valign: "middle", rowH: [0.5, 0.55, 0.55], margin: 0.12,
      objectName: "Latency table",
    });
    T(s, "Cost: about $0.0002–0.0004 per slide for the planner LLM and $0.0045 per API image. Local images are free.", { x: M, y: 6.0, w: CW, h: 0.3, fontFace: F.L, fontSize: 13, color: C.text2 });
  }

  // 부록 3: 측정 방법
  {
    const s = S("CONTENT", "Backup");
    tag(s, "Backup", H.accent4);
    s.addText("How the experiments were measured", { placeholder: "title" });
    const b = (t, last) => ({ text: t, options: { bullet: { indent: 18 }, breakLine: !last } });
    T(s, [
      b("Score: CLIP ViT-B/32 cosine similarity × 100, not the generators' own text encoder"),
      b("X3, X2 (Questions 1 and 2): 12 lecture scenes × 6 fixed seeds, one setting at a time, 95% bootstrap CIs"),
      b("X4 (Question 3): 42 scenarios, 28 with pictures in both, 6 seeds, 20,000 sign flips"),
      b("Times: medians on an Apple M5 laptop (16 GB, MPS); first call excluded as warm-up"),
      b("X1: DDPM at 10 steps broke shapes and DDIM didn't, yet CLIP gave 25.5 vs 25.1"),
      b("X3: SD-Turbo is based on SD 2.1 (larger text encoder), so not distillation alone"),
      b("Bug found: prompts over CLIP's 77 tokens lost their style words; fixed"),
      b("Dropped: CLIP as a fake-text detector (1 of its top 6 picks had text)", true),
    ], { x: M, y: 1.95, w: CW, h: 4.7, fontSize: 15, paraSpaceAfter: 8 });
  }

  await pres.writeFile({ fileName: OUT });
  if (APPLY_THEME) {
    const { applyTheme } = require(APPLY_THEME);
    await applyTheme(OUT, THEME);
  }
  console.log("wrote", OUT, "slides:", n);
}

// ───────────────────────── script.md ─────────────────────────
function writeScript() {
  const main = SCRIPT.filter((s) => !s.backup);
  // 합계는 장별 5초 반올림 전 값을 더한 뒤 5초 단위로 반올림한다 (반올림이 쌓여 합계가 흔들리지 않게)
  const rawOf = (s, wpm) => (s.t && s.t !== "-" ? secondsOf(s) : s.en.split(/\s+/).length / (wpm / 60) + 4);
  const total = Math.round(main.reduce((a, s) => a + rawOf(s, 140), 0) / 5) * 5;
  const demoNo = SCRIPT.findIndex((s) => s.title === "Live demo") + 1;
  const L = [];
  L.push("# NextSlide 발표 대본 (영어 / 한국어)", "");
  L.push(`발표 파일: [NextSlide_final.pptx](NextSlide_final.pptx). 슬라이드 노트에도 같은 대본이 들어 있습니다. 이 파일과 노트는 \`build_deck.js\`가 함께 만듭니다.`, "");
  L.push(`- 예상 시간: 약 ${koTime(total)}(본문 ${main.length}장, 시연 2분 포함, 영어 대본을 분당 약 140단어로 읽고 장마다 전환 4초를 더한 값). 부록 ${SCRIPT.length - main.length}장은 질문이 나올 때만 씁니다.`);
  const slow = Math.round(main.reduce((a, s) => a + rawOf(s, 120), 0) / 5) * 5;
  L.push(`- 분당 120단어로 천천히 말하면 약 ${koTime(slow)}입니다. 연습할 때 시간을 재 보세요.`);
  L.push(`- 시연을 발표 끝에 하려면 PowerPoint에서 ${demoNo - 1}번(확산 과정)과 ${demoNo}번(Live demo) 슬라이드를 ${main.length}번(To sum up) 앞으로 함께 옮기면 됩니다. 대본 순서도 같이 옮깁니다.`);
  if (!TEAM) L.push("- 첫 대사의 [team and names] 자리는 팀과 발표자 이름입니다. 이름과 학번은 공개 저장소에 올리지 않습니다. 같은 폴더에 `team.local.json`(`title_lines`: 표지 줄 목록, `intro_en`, `intro_ko`: 첫 대사에 넣을 말)을 만들고 `--team`을 붙여 빌드하면, 표지와 첫 대사에 이름이 들어간 덱과 대본이 `named/` 폴더에 만들어집니다.");
  L.push("- 글꼴: 덱은 나눔스퀘어 네오(NanumSquare Neo, NAVER 무료 글꼴)를 씁니다. 발표할 컴퓨터에 먼저 설치하세요(`fonts/README.md`). 없으면 PowerPoint가 다른 글꼴로 바꿔 보여 줍니다.", "");
  SCRIPT.forEach((s, i) => {
    if (s.backup && !SCRIPT[i - 1].backup) L.push("## 부록 (질문 대비)", "");
    L.push(`${s.backup ? "###" : "##"} ${i + 1}. ${s.title}${s.backup ? "" : ` (${timeOf(s)})`}`, "", `**EN** ${s.en}`, "", `**KO** ${s.ko}`, "");
    if (s.title === "Live demo") {
      L.push("### 시연 대본 (Demo script)", "");
      L.push("준비: 백엔드를 `IMAGE_PROVIDER=local LOCAL_IMAGE_MODEL=sd15`로 켜면 디노이징 미리보기가 약 12초 동안 보입니다(SD-Turbo는 0.6초라 거의 안 보임). 청중 화면을 두 번째 창이나 프로젝터에 띄웁니다.", "");
      DEMO.forEach((d) => {
        L.push(`**${d.step}** (${d.time})`, "", `- 시스템에 말할 문장(한국어): ${d.speak}`);
        if (d.meaning) L.push(`  - 뜻: ${d.meaning}`);
        L.push(`- 설명 EN: ${d.point_en}`, `- 설명 KO: ${d.point_ko}`, "");
      });
      L.push("문제가 생기면: 마이크가 안 될 때는 텍스트 입력의 \"발화로 입력\"에 같은 문장을 넣어 계속합니다. 그림이 늦게 나오면 \"The picture takes a few more seconds.\"라고 말하고 다음 단계로 넘어갑니다.", "");
    }
  });
  L.push("## 예상 질문과 답변 (Q&A)", "");
  QA.forEach((q, i) => {
    L.push(`**Q${i + 1}. ${q.q_en}** (${q.q_ko})`, "", `- EN: ${q.a_en}`, `- KO: ${q.a_ko}`, "");
  });
  fs.writeFileSync(path.join(OUT_DIR, "script.md"), L.join("\n"));
  console.log("wrote script.md, total", total, "s, at 120 wpm", slow, "s");
}

build().then(writeScript).catch((e) => { console.error(e); process.exit(1); });
