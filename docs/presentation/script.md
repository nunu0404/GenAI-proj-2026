# NextSlide 발표 대본 (영어 / 한국어)

발표 파일: [NextSlide_final.pptx](NextSlide_final.pptx). 슬라이드 노트에도 같은 대본이 들어 있습니다. 이 파일과 노트는 `build_deck.js`가 함께 만듭니다.

- 예상 시간: 약 9분 35초(본문 22장, 시연 2분 포함, 영어 대본을 분당 약 140단어로 읽고 장마다 전환 4초를 더한 값). 부록 3장은 질문이 나올 때만 씁니다.
- 분당 120단어로 천천히 말하면 약 10분 55초입니다. 연습할 때 시간을 재 보세요.
- 시연을 발표 끝에 하려면 PowerPoint에서 12번 슬라이드(Live demo)를 22번(To sum up) 앞으로 옮기면 됩니다. 대본 순서도 같이 옮깁니다.
- [name] 자리에 이름을 넣어 말하세요. 표지에는 이름이 없으니 필요하면 직접 추가하세요.
- 글꼴: 덱은 나눔스퀘어 네오(NanumSquare Neo, NAVER 무료 글꼴)를 씁니다. 발표할 컴퓨터에 먼저 설치하세요(`fonts/README.md`). 없으면 PowerPoint가 다른 글꼴로 바꿔 보여 줍니다.

## 1. Title (0:15)

**EN** Hello, I'm [name]. Today I'll show you NextSlide. You just say what the next slide should show, and it gets made while you keep talking.

**KO** 안녕하세요, [이름]입니다. 오늘 소개할 프로젝트는 NextSlide입니다. 다음 장에 무엇을 보여 줄지 말만 하면, 말을 이어 가는 동안 그 장이 만들어집니다.

## 2. An idea, but no slide (0:20)

**EN** Imagine a professor in class. The students look lost, so the professor comes up with an analogy. Overfitting is like a student who memorized old exam answers. Good analogy, but there's no slide for it. Making one now means stopping the lecture.

**KO** 강의 중인 교수님을 떠올려 보겠습니다. 학생들이 잘 못 따라오자 교수님이 비유를 하나 꺼냅니다. 과적합은 기출문제 답만 외운 학생과 같다고요. 좋은 비유인데 보여 줄 슬라이드가 없습니다. 지금 만들려면 강의를 멈춰야 합니다.

## 3. Just say it (0:15)

**EN** With NextSlide, the professor just says it out loud, like this sentence in Korean. 'In the next slide, I'll explain overfitting with a student who memorized the exam questions.'

**KO** NextSlide를 쓰면 그냥 말로 하면 됩니다. 예를 들면 이렇게요. '다음 슬라이드에서는 과적합을 시험 문제를 외운 학생에 비유해서 설명하겠습니다.'

## 4. The slide it made (0:15)

**EN** And this is the slide that came out. A title, three short points, and a picture. This one used an image API, and it took about twenty seconds.

**KO** 그러면 이런 장이 나옵니다. 제목, 짧은 설명 세 줄, 그리고 그림입니다. 이 장은 이미지 API로 만들었고 20초 정도 걸렸습니다.

## 5. How it works (0:30)

**EN** It works in three steps. It listens, it decides if this is a request, and it makes the slide. Other tools work differently. Slide generators need a typed prompt before class, and ZeroPrep changes the screen on every sentence. NextSlide waits for a spoken request, uses what was just said, and shows the presenter first.

**KO** 동작은 세 단계입니다. 듣고, 요청인지 판단하고, 장을 만듭니다. 다른 도구와는 다릅니다. 슬라이드 생성 도구는 수업 전에 프롬프트를 입력해야 하고, ZeroPrep은 문장마다 화면을 바꿉니다. NextSlide는 말로 한 요청을 기다리고, 방금 한 말을 함께 쓰고, 발표자에게 먼저 보여 줍니다.

## 6. Only clear requests (0:20)

**EN** The second step is the most important. A wrong slide would interrupt the lecture. So it reacts only to clear requests. It ignores 'don't make a slide', and it ignores quotes. In my test, it got 56 out of 60 sentences right.

**KO** 두 번째 단계가 가장 중요합니다. 엉뚱한 장이 나오면 강의가 끊기니까요. 그래서 분명한 요청에만 반응합니다. '만들지 마세요' 같은 말이나 인용한 말은 무시합니다. 평가 문장 60개 중 56개를 맞혔습니다.

## 7. You see it first (0:15)

**EN** The new slide goes to the presenter first. The text comes right away, and the picture a bit later. The audience sees it only when the presenter moves on.

**KO** 새 장은 발표자에게 먼저 갑니다. 글이 바로 오고 그림은 조금 뒤에 옵니다. 청중은 발표자가 넘길 때 비로소 봅니다.

## 8. What was said before (0:25)

**EN** This is the part I worked on most. In this history class, the teacher talks about the Joseon civil service exam, then says, 'show the exam hall.' That alone is not clear. So NextSlide also sends the last ninety seconds of speech and the current slide.

**KO** 제가 가장 공들인 부분입니다. 이 역사 수업에서 선생님은 조선의 과거 시험 이야기를 하다가 '시험장 풍경을 보여 주세요'라고 합니다. 이 말만으로는 분명하지 않습니다. 그래서 NextSlide는 직전 90초 동안 한 말과 지금 장도 같이 보냅니다.

## 9. Same request, different picture (0:20)

**EN** Same request, same model, same seed. With the request only, we get a modern classroom. With what the teacher said before, we get the Joseon exam hall. And nobody wrote a prompt.

**KO** 요청도, 모델도, 시드도 같습니다. 요청만 주면 요즘 교실이 나옵니다. 앞에서 한 말까지 주면 조선의 과거 시험장이 나옵니다. 프롬프트는 아무도 쓰지 않았습니다.

## 10. A picture only when it helps (0:15)

**EN** We learned in Lecture 17 that image models still get text and numbers wrong. So only pictures go to the image model. Equations and comparisons are drawn by the app itself.

**KO** 17강에서 배웠듯이 이미지 모델은 아직 글자와 숫자를 자주 틀립니다. 그래서 그림만 이미지 모델에 맡기고, 수식과 비교표는 앱이 직접 그립니다.

## 11. Watching diffusion (0:20)

**EN** Now, a link to our class. At every step, the diffusion model guesses the final image, x-hat-zero from Lecture 17. I show this guess on screen, so you can watch the picture take shape. You'll see it in the demo.

**KO** 이제 수업 내용과 연결해 보겠습니다. 확산 모델은 단계마다 최종 그림, 즉 17강에서 배운 x̂₀를 추측합니다. 이 추측을 화면에 보여 줘서 그림이 만들어지는 과정을 볼 수 있게 했습니다. 시연에서 직접 보시게 됩니다.

## 12. Live demo (2:00)

**EN** Now let me show you the real thing. I'll play the professor. The system is built for Korean lectures, so I'll speak in Korean and then translate. Please watch for these four things. (Run the demo. See the demo script below.)

**KO** 이제 실제로 보여 드리겠습니다. 제가 교수 역할을 하겠습니다. 한국어 강의용 시스템이라 한국어로 말하고 바로 영어로 옮기겠습니다. 이 네 가지를 봐 주세요. (시연 진행. 아래 시연 대본 참고)

### 시연 대본 (Demo script)

준비: 백엔드를 `IMAGE_PROVIDER=local LOCAL_IMAGE_MODEL=sd15`로 켜면 디노이징 미리보기가 약 12초 동안 보입니다(SD-Turbo는 0.6초라 거의 안 보임). 청중 화면을 두 번째 창이나 프로젝터에 띄우고, 같은 흐름을 녹화한 백업 영상을 준비합니다.

**1. Normal speech: nothing happens** (0:20)

- 시스템에 말할 문장(한국어): 과적합은 모델이 학습 데이터에 지나치게 맞춰져서 새로운 데이터에는 잘 대응하지 못하는 현상입니다.
  - 뜻: Overfitting is when a model fits the training data too closely and fails on new data.
- 설명 EN: Point at the live caption. "I just explained overfitting in Korean. That's an explanation, not a request. So nothing happens."
- 설명 KO: 자막을 가리키며: "방금 한국어로 과적합을 설명했습니다. 요청이 아니라 설명이라서 아무 일도 일어나지 않습니다."

**2. Request: the text comes first** (0:40)

- 시스템에 말할 문장(한국어): 다음 슬라이드에서는 과적합을 시험 문제를 외운 학생에 비유해서 설명하겠습니다.
  - 뜻: In the next slide, I'll explain overfitting with a student who memorized the exam answers.
- 설명 EN: "Now I asked for a slide. In the next slide, explain overfitting with a student who memorized the exam answers. The request is detected. In my preview, the title and the points come first. The audience screen hasn't changed yet."
- 설명 KO: "이번에는 슬라이드를 요청했습니다. '다음 슬라이드에서는 과적합을 시험 문제를 외운 학생에 비유해서 설명하겠습니다.' 요청으로 인식됐고, 제 미리보기에 제목과 본문이 먼저 뜹니다. 청중 화면은 아직 그대로입니다."

**3. Denoising preview, then advance** (0:30)

- 시스템에 말할 문장(한국어): (없음. 그림이 만들어지는 동안 영어로 계속 설명합니다.)
- 설명 EN: "For the demo, I'm using Stable Diffusion 1.5, so you can see the steps. SD-Turbo is too fast to see. This blurry picture is x-hat-zero, the model's guess at each step. Okay, it's ready. When I move to it, the audience sees it too." Press the right arrow key.
- 설명 KO: "시연에서는 단계가 보이도록 Stable Diffusion 1.5를 씁니다. SD-Turbo는 너무 빨라서 보이지 않습니다. 이 흐린 그림이 단계마다 모델이 추측한 x̂₀입니다. 이제 준비됐습니다. 넘기면 청중 화면에도 나타납니다." 오른쪽 방향키.

**4. Negation: ignored** (0:20)

- 시스템에 말할 문장(한국어): 다음 슬라이드는 만들지 마세요.
  - 뜻: Don't make a next slide.
- 설명 EN: "Now I said, don't make a next slide. That's a negation, so nothing is made."
- 설명 KO: "이번에는 '다음 슬라이드는 만들지 마세요'라고 했습니다. 하지 말라는 말이라서 아무것도 만들지 않습니다."

문제가 생기면: "Let me switch to the recorded video." (녹화 영상으로 넘어가겠습니다.) 마이크가 안 되면 텍스트 입력의 "발화로 입력"에 같은 문장을 넣습니다.

## 13. Q1 setup (0:30)

**EN** Now, the experiments. Each time, I'll show the setup first. Question one. Is it fast enough for a live lecture? I compared Stable Diffusion 1.5 with 25 steps, and SD-Turbo, a distilled model that needs only two. Both drew the same 12 lecture scenes. I measured the time per image and the CLIP score, which shows how well the picture matches the sentence.

**KO** 이제 실험입니다. 질문마다 실험 설정부터 보여 드리겠습니다. 첫 번째 질문입니다. 강의 중에 쓸 만큼 빠를까요? 25단계짜리 Stable Diffusion 1.5와, 2단계면 되는 증류 모델 SD-Turbo를 비교했습니다. 두 모델 모두 같은 강의 장면 12개를 그렸습니다. 그림 한 장에 걸린 시간과, 그림이 문장과 얼마나 맞는지 보여 주는 CLIP 점수를 쟀습니다.

## 14. Q1 result (0:25)

**EN** Stable Diffusion 1.5 takes eleven seconds per image. With guidance, it runs the U-Net fifty times. SD-Turbo runs it only twice, so it takes under a second. Over several runs, the whole slide went from about sixteen seconds to about three and a half. So for local pictures, I use SD-Turbo.

**KO** Stable Diffusion 1.5는 그림 한 장에 11초가 걸립니다. 가이던스 때문에 U-Net을 50번 돌리기 때문입니다. SD-Turbo는 두 번만 돌려서 1초도 안 걸립니다. 여러 번 재 보니 장 전체로는 16초 정도에서 3.5초 정도로 줄었습니다. 그래서 그림을 로컬에서 만들 때는 SD-Turbo를 씁니다.

## 15. Q2 setup (0:25)

**EN** Question two. What does guidance change? Lecture 17 says stronger guidance follows the prompt better, but gives less variety. So I changed only the guidance scale. I drew each scene with six seeds and measured variety, how different those pictures are from each other.

**KO** 두 번째 질문입니다. 가이던스는 무엇을 바꿀까요? 17강에서 가이던스를 세게 하면 프롬프트를 더 잘 따르지만 다양성은 줄어든다고 배웠습니다. 그래서 가이던스 값만 바꿨습니다. 장면마다 시드 여섯 개로 그려서, 그 그림들이 서로 얼마나 다른지를 다양성으로 쟀습니다.

## 16. Q2 result: pictures (0:15)

**EN** This is one scene with the same seed. At one, you can barely see anything. At seven point five, you can clearly see a hiker in the valley.

**KO** 같은 시드로 그린 장면 하나입니다. 1에서는 거의 아무것도 보이지 않고, 7.5에서는 골짜기를 걷는 등산객이 또렷하게 보입니다.

## 17. Q2 result: the trade-off (0:30)

**EN** Across all 12 scenes, the CLIP score goes up until three, then stays flat. Variety keeps going down. At twelve, it's lower than at one in every scene, just like the lecture said. In the system, the SD 1.5 mode uses seven point five. Weak guidance on SD-Turbo didn't remove the fake text, so it stays off.

**KO** 장면 12개 전체로 보면 CLIP 점수는 3까지 오르고 그 뒤로는 거의 그대로입니다. 다양성은 계속 줄어서, 12에서는 12개 장면 모두 1보다 낮습니다. 수업에서 배운 그대로입니다. 시스템에서는 SD 1.5 모드에 7.5를 씁니다. SD-Turbo에 약한 가이던스를 켜 봤지만 가짜 글자가 없어지지 않아서 꺼 두었습니다.

## 18. Q3 test data (0:30)

**EN** Question three is the main one. Does the lecture context help? With an AI assistant, I wrote 42 lecture scenarios, 30 from this course. In this one, the lecturer compares noise to ink spreading in water, then asks for the reverse with the same analogy. I wrote down the intended picture and saved it in git before generating.

**KO** 세 번째 질문이 가장 중요합니다. 강의 맥락이 도움이 될까요? AI 보조 도구와 함께 강의 시나리오 42개를 만들었고, 30개는 이 수업에서 가져왔습니다. 이 예에서 강사는 잡음을 물에 퍼지는 잉크에 비유하고, 같은 비유로 역방향을 보여 달라고 합니다. 강사가 뜻한 그림은 생성하기 전에 적어서 git에 저장해 두었습니다.

## 19. Q3 setup (0:20)

**EN** Each request runs twice. A gets only the request. B also gets the three sentences before it and the current slide. Then CLIP measures how close each picture is to the intended scene, and a paired permutation test compares A and B.

**KO** 요청마다 두 번 돌립니다. A는 요청만 받고, B는 앞의 세 문장과 지금 장까지 받습니다. 그다음 그림이 정답 장면과 얼마나 가까운지 CLIP으로 재고, 짝지은 순열 검정으로 A와 B를 비교합니다.

## 20. Q3 result (0:25)

**EN** Most bars are above zero. On average, B was 2.1 points closer, with a p-value of 0.005. The exam hall and the ink are the tallest bars, so a typical gain is a bit smaller, about 1.8. And without the context, the system asked 'which one?' seven times out of 42. With it, never.

**KO** 대부분의 막대가 0보다 위에 있습니다. 평균으로 B가 2.1점 더 가까웠고 p값은 0.005입니다. 시험장과 잉크가 가장 긴 막대라서, 보통은 이보다 조금 작은 1.8점 정도 차이입니다. 또 맥락이 없을 때는 42번 중 7번 '어떤 거요?'라고 되물었고, 맥락이 있을 때는 한 번도 묻지 않았습니다.

## 21. Still hard (0:25)

**EN** Some problems remain. The fast model draws fake text in about 9 of 34 images, and prompt rules didn't fix it. CLIP is my only judge so far, and I wrote the scenarios with an AI assistant. So next, I'll run a blind test with real people.

**KO** 아직 남은 문제도 있습니다. 빠른 모델이 34장 중 9장 정도에 가짜 글자를 그렸고, 프롬프트 규칙으로도 고쳐지지 않았습니다. 지금까지 평가는 CLIP 하나뿐이고 시나리오도 AI 보조 도구와 함께 썼습니다. 그래서 다음에는 사람이 직접 보는 블라인드 평가를 하려고 합니다.

## 22. To sum up (0:20)

**EN** So, just say what the next slide should show, and it's ready in a few seconds. The lecture context brings the picture closer to what you meant. The weak point is still the image model. Thank you. I'm happy to take questions.

**KO** 정리하면, 다음 장에 보여 줄 것을 말하기만 하면 몇 초 안에 준비됩니다. 강의 맥락을 쓰면 그림이 뜻한 것에 더 가까워집니다. 아직 약한 부분은 이미지 모델입니다. 감사합니다. 질문 받겠습니다.

## 부록 (질문 대비)

### 23. Backup: prior work

**EN** (If asked about prior work.) Tools like ZeroPrep react to every sentence and show the result to the audience right away. NextSlide is different in three ways. It reacts only to clear requests, it shows the presenter first, and it picks the kind of slide instead of always making cards.

**KO** (이전 연구를 물으면 사용) ZeroPrep 같은 도구는 모든 문장에 반응해서 결과를 바로 청중에게 보여 줍니다. NextSlide는 세 가지가 다릅니다. 분명한 요청에만 반응하고, 발표자에게 먼저 보여 주고, 늘 카드를 만드는 대신 장의 종류를 고릅니다.

### 24. Backup: system numbers

**EN** (If asked about the detector, tests or speed.) The detector got 56 out of 60 test sentences right. It never missed a request. It made one slide it shouldn't have, and three times it asked 'which topic?' when it didn't need to. There are 112 automated backend tests. Over repeated runs, a slide with a picture took a median of 3.6 seconds with local SD-Turbo, and 16 seconds with the image API.

**KO** (감지기, 테스트, 속도를 물으면 사용) 감지기는 평가 문장 60개 중 56개를 맞혔습니다. 요청을 놓친 적은 없습니다. 만들면 안 되는데 만든 경우가 한 번, 괜히 주제를 되물은 경우가 세 번입니다. 자동 백엔드 테스트는 112개입니다. 반복해서 재 보니 그림이 있는 장은 로컬 SD-Turbo로 중앙값 3.6초, 이미지 API로 16초 걸렸습니다.

### 25. Backup: how it was measured

**EN** (If asked about the method.) The score is CLIP ViT-B/32 cosine similarity times 100. It's a different model from the text encoders inside the generators. Questions one and two use 12 scenes with six seeds each. Times are medians on my laptop, an Apple M5 with 16 GB, and I skipped the first warm-up run. The confidence intervals come from resampling the scenes. The Q3 test flips the sign of each pair's difference 20,000 times. Also, SD-Turbo is based on SD 2.1, so its gain is not only from distillation. And the experiments found a real bug. Prompts longer than 77 tokens lost their style words. That's fixed now.

**KO** (실험 방법을 물으면 사용) 점수는 CLIP ViT-B/32로 잰 코사인 유사도에 100을 곱한 값이고, 생성 모델 안의 텍스트 인코더와는 다른 모델입니다. 질문 1과 2는 장면 12개를 시드 여섯 개씩 그렸습니다. 시간은 제 노트북(Apple M5, 16GB)에서 잰 중앙값이고, 첫 번째 워밍업 실행은 뺐습니다. 신뢰구간은 장면을 다시 뽑는 방식으로 구했습니다. 질문 3의 검정은 짝 차이의 부호를 20,000번 뒤집었습니다. 또 SD-Turbo는 SD 2.1 기반이라 좋아진 것이 증류만의 효과는 아닙니다. 그리고 실험하다가 실제 버그를 찾았습니다. 77토큰을 넘는 프롬프트에서 화풍 문구가 잘렸는데, 지금은 고쳤습니다.

## 예상 질문과 답변 (Q&A)

**Q1. Isn't this just chaining APIs?** (API를 이어 붙인 것 아닌가요?)

- EN: Two parts are my own work. First, the condition design: the condition is built automatically from the lecture, and I measured its effect (X4, p = 0.005). Second, the image stage now runs on local diffusion models that I benchmarked one setting at a time (X1 to X3), plus the x-hat-zero denoising preview.
- KO: 제 작업은 두 가지입니다. 첫째, 강의에서 조건을 자동으로 만드는 조건 설계이고, 그 효과를 측정했습니다(X4, p=0.005). 둘째, 이미지 단계를 로컬 확산 모델로 바꾸고 설정을 하나씩 바꿔 비교했으며(X1~X3), x̂₀ 디노이징 미리보기를 구현했습니다.

**Q2. Why rules instead of an LLM for detecting requests?** (요청 감지를 왜 LLM이 아니라 규칙으로 하나요?)

- EN: Cost, latency, and false triggers. An LLM call for every utterance is slow and expensive, and a false trigger interrupts the lecture. The rules got 56 of 60 right on my test set, with no missed requests and one false generation. The set was written by me, so it is optimistic.
- KO: 비용, 지연, 오작동 때문입니다. 발화마다 LLM을 부르면 느리고 비싸며, 잘못 생성되면 강의가 끊깁니다. 규칙은 평가 세트 60개 중 56개를 맞혔고, 놓친 요청 0건, 잘못 생성 1건이었습니다. 제가 쓴 평가 세트라 결과가 낙관적일 수 있습니다.

**Q3. What if the generated content is wrong?** (생성된 내용이 틀리면 어떻게 하나요?)

- EN: The audience never sees a slide until I advance to it. In the presenter preview I can edit the title and bullets, retry the image, or cancel the job.
- KO: 제가 넘기기 전에는 청중이 새 장을 보지 못합니다. 발표자 미리보기에서 제목과 본문을 고치거나, 그림을 다시 만들거나, 작업을 취소할 수 있습니다.

**Q4. How fast and how expensive is it?** (속도와 비용은 어느 정도인가요?)

- EN: With local SD-Turbo, a slide with a picture took a median of 3.6 seconds from request to finished slide, and the image itself about 0.7 seconds (8 runs). The planner LLM costs about 0.02 to 0.04 cents per slide, and local images are free. With the gpt-image-2 API it was a median of 16 seconds (4 runs), and about 0.45 cents per image.
- KO: 로컬 SD-Turbo 기준으로 그림이 있는 장은 요청부터 완성까지 중앙값 3.6초, 그림만 약 0.7초였습니다(8회). 기획 LLM 비용은 장당 약 $0.0002~0.0004이고 로컬 그림은 무료입니다. gpt-image-2 API로는 중앙값 16초(4회), 그림당 약 $0.0045였습니다.

**Q5. How does the denoising preview work?** (디노이징 미리보기는 어떻게 동작하나요?)

- EN: At each step the scheduler already computes the predicted clean sample, x-hat-zero equals x_t minus the square root of one minus alpha-bar times the predicted noise, divided by the square root of alpha-bar. I capture it, project the 4 latent channels to RGB with a fixed linear matrix, and send a small JPEG over WebSocket. No VAE decoding is needed.
- KO: 스케줄러가 매 스텝 이미 계산하는 x̂₀ = (x_t − √(1−ᾱ_t) ε̂) / √ᾱ_t 를 가로챕니다. 잠재 4채널을 고정 선형 행렬로 RGB에 투영하고, 작은 JPEG로 WebSocket을 통해 보냅니다. VAE 디코딩이 필요 없습니다.

**Q6. Can you trust the CLIP score?** (CLIP 점수를 믿을 수 있나요?)

- EN: Not on its own. X1 showed that CLIP misses broken images, and my CLIP-based text detector failed validation. I used a different CLIP model from the generators to reduce bias, and a blind human evaluation is the next step.
- KO: 단독으로는 아닙니다. X1에서 CLIP이 깨진 그림을 잡지 못했고, CLIP으로 글자를 판정하는 방법도 검증에서 실패했습니다. 편향을 줄이려고 생성 모델과 다른 CLIP을 썼고, 다음 단계는 블라인드 사람 평가입니다.

**Q7. Is +2.1 a big difference?** (+2.1은 큰 차이인가요?)

- EN: It is real but moderate. On the same CLIP scale, raising guidance from 1 to 3 moved the score by about 3, and switching from SD 1.5 to SD-Turbo by about 2. The two examples I showed are the largest gains, and the median is 1.8.
- KO: 분명하지만 크지는 않습니다. 같은 CLIP 척도에서 가이던스를 1에서 3으로 올리면 약 3점, SD 1.5에서 SD-Turbo로 바꾸면 약 2점이 움직였습니다. 보여 드린 두 예가 가장 큰 경우이고, 중앙값은 1.8입니다.

**Q8. Isn't “request only” a straw man?** (‘요청만’ 조건은 너무 약한 비교 대상 아닌가요?)

- EN: Partly. Most requests point back with words like “that analogy”, where A cannot know the answer. For the 9 scenarios without such words, B was still higher, by 3.3 on average and in 7 of 9, with p equal to 0.04. But 9 is a small number.
- KO: 일부는 맞습니다. 대부분의 요청이 ‘그 비유’처럼 앞을 가리켜서 A는 답을 알 수 없습니다. 그런 말이 없는 시나리오 9개에서도 B가 평균 3.3점 높았고 9개 중 7개에서 앞섰습니다(p=0.04). 다만 9개는 적은 수입니다.

**Q9. The test context was three clean sentences. Does it work on real speech?** (시험한 맥락은 깔끔한 세 문장이었는데, 실제 강의 음성에서도 되나요?)

- EN: I haven't measured that. Real speech-to-text over 90 seconds has filler words and recognition errors. Testing with recorded lectures is the next step after the human evaluation.
- KO: 아직 측정하지 않았습니다. 실제 90초 전사에는 군말과 인식 오류가 섞입니다. 녹음한 강의로 시험하는 것이 사람 평가 다음 단계입니다.

**Q10. Who sees the x̂₀ preview if SD-Turbo finishes in 0.7 seconds?** (SD-Turbo가 0.7초면 끝나는데 x̂₀ 미리보기는 누가 보나요?)

- EN: With SD-Turbo, almost nobody. The preview is for the SD 1.5 mode, which takes about 11 seconds. I use that mode in the demo so the steps are visible. Otherwise, the local mode uses SD-Turbo.
- KO: SD-Turbo에서는 거의 보이지 않습니다. 미리보기는 약 11초 걸리는 SD 1.5 모드를 위한 것이고, 시연에서는 과정이 보이도록 그 모드를 씁니다. 평소 로컬 모드에서는 SD-Turbo를 씁니다.

**Q11. Why sweep guidance if SD-Turbo uses none?** (SD-Turbo는 가이던스를 쓰지 않는데 왜 가이던스 실험을 했나요?)

- EN: The SD 1.5 mode uses guidance 7.5, which sits on the flat part of the curve. I also tried weak guidance on SD-Turbo to suppress fake text. It was 30 to 40 percent slower, the fake text stayed, and at 3 the colors oversaturated, so SD-Turbo stays without guidance.
- KO: SD 1.5 모드는 가이던스 7.5를 쓰는데, 곡선이 평평해진 구간입니다. SD-Turbo에도 가짜 글자를 줄이려고 약한 가이던스를 켜 봤습니다. 30~40% 느려졌고 가짜 글자는 그대로였으며, 3에서는 색이 과해져서 SD-Turbo는 가이던스 없이 둡니다.

**Q12. Why use SD-Turbo instead of gpt-image-2?** (왜 gpt-image-2 대신 SD-Turbo를 쓰나요?)

- EN: Both are supported, and one environment variable picks which. SD-Turbo makes a picture in under a second instead of about 13, so the whole slide is ready in about 3.5 seconds instead of 16. It runs locally for free, and I can open up the sampling process. But it draws fake text in some images, so my default setting is still the image API.
- KO: 둘 다 쓸 수 있고 환경변수 하나로 고릅니다. SD-Turbo는 그림이 13초 정도 대신 1초 안에 나와서 장 전체가 16초 대신 약 3.5초에 준비됩니다. 로컬에서 무료로 돌고 샘플링 과정을 직접 다룰 수 있습니다. 다만 일부 그림에 가짜 글자가 생겨서, 지금 기본 설정은 아직 이미지 API입니다.

**Q13. Does it work for English lectures?** (영어 강의에서도 되나요?)

- EN: Not yet. Speech recognition is set to Korean and the detector rules are Korean phrases. The planner LLM itself can write English slides, so adding English trigger phrases and switching the STT language is the main work.
- KO: 아직은 아닙니다. 음성 인식 언어가 한국어이고 감지 규칙도 한국어 표현입니다. 기획 LLM은 영어 슬라이드도 쓸 수 있으므로, 영어 요청 표현을 추가하고 STT 언어를 바꾸는 것이 주된 작업입니다.
