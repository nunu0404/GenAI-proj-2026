# NextSlide: 말하면 만들어지는 다음 슬라이드

강의하면서 “다음 슬라이드에서는 ○○를 설명하겠습니다”라고 말하면, 최근 강의 내용을 반영한 새 슬라이드를 만들어 다음 장으로 준비해 주는 웹 발표 시스템입니다. 결과물은 PPT 파일이 아니라 같은 웹 화면 안에서 넘기며 발표하는 슬라이드 쇼입니다. 시스템은 한국어 강의를 대상으로 합니다.

DGIST 생성형 AI 수업(2026년 가을) 기말 프로젝트입니다. 처음 보는 사람을 위한 쉬운 설명은 [docs/explainer/NextSlide_explained.html](docs/explainer/NextSlide_explained.html)에 있습니다(브라우저로 여세요).

## 동작 방식

1. **듣기**: 강의 음성을 실시간으로 받아 적습니다. Gemini Live 전사(임시 기본 `gemini-3.5-transcribe-live`, 16kHz)를 서버가 중계하고, 발화 구간은 서버 VAD로 나눕니다. OpenAI `gpt-live-transcribe`도 고를 수 있습니다.
2. **판단**: 규칙 기반 감지기가 “다음 슬라이드에서는 ○○를 설명하겠습니다” 같은 분명한 요청만 골라냅니다. 부정문(“만들지 마세요”)과 인용문은 무시합니다. 발화마다 LLM을 부르지 않으므로 비용과 지연이 없습니다.
3. **만들기**: 기획 LLM(임시 기본 OpenAI `gpt-6-luna`, Claude도 선택 가능)이 요청과 직전 90초의 강의 발화, 현재 장을 보고 장의 형태와 내용을 정합니다. 출력은 JSON 스키마로 강제하고 Pydantic으로 검증합니다. 그림이 필요한 장만 이미지 모델로 그립니다.
   - 로컬 확산 모델: SD-Turbo(2스텝, 약 0.7초) 또는 SD 1.5(DDIM 25스텝, 약 11초). API 비용이 없습니다.
   - 이미지 API: OpenAI `gpt-image-2`(1536x864, quality low, 그림 약 11~15초, 장당 약 $0.0045). 지금 설정 파일의 기본값입니다.
4. **보여 주기**: 새 장은 발표자 화면에 먼저 뜹니다. 제목과 본문이 먼저 나오고 그림은 나중에 채워지며, 발표자가 넘겨야 청중 화면에 나옵니다.

모델 ID와 품질은 모두 환경변수로 바꿀 수 있는 임시 설정입니다. 선택 근거와 과금 경로는 [docs/model-cost-decision.md](docs/model-cost-decision.md)에 있습니다. 세 단계 모두 어댑터로 분리되어 있고, 자격증명이 없으면 mock 모드로 동작합니다(화면에 MOCK 표시).

## 현재 상태 (2026-11-29)

| 항목 | 상태 |
|---|---|
| 실제 API로 전체 흐름 | 동작 확인 (2026-11-05, 실제 마이크 포함, 단계별 n=1). [docs/results.md](docs/results.md) 1-1절 |
| 장 전체 시간 (그림이 있는 장, 중앙값) | 로컬 SD-Turbo 3.6초(8회), 이미지 API 16.3초(4회). 2026-11-29 반복 측정 |
| 백엔드 자동 테스트 | 112개 통과 |
| 요청 감지 평가 | 60문장 중 56개 정답(93.3%). 놓친 요청 0건, 잘못 만든 장 1건 |
| 확산 모델 비교 실험 | X1~X5 완료. [docs/diffusion-experiments.md](docs/diffusion-experiments.md) |
| 사람 블라인드 평가 | 하지 않음. 그림 평가는 CLIP 점수 하나뿐입니다 |

## 실험 요약

발표에서는 아래 세 질문으로 묶었습니다. 원자료는 [eval/results/diffusion/](eval/results/diffusion/)에 있습니다.

| 발표의 질문 | 실험 | 결과 |
|---|---|---|
| Q1. 빠른 모델로 충분한가 | X3. SD 1.5(DDIM 25스텝, CFG 7.5)와 SD-Turbo(2스텝). 강의 비유 장면 12개, 시드 6개 | 그림 한 장 11.1초와 0.66초(약 17배). CLIP 점수 26.0과 28.2, 12개 장면 중 11개에서 SD-Turbo가 높음(p=0.002). 장 전체는 이미지 API 16.3초, 로컬 SD-Turbo 3.6초(중앙값) |
| Q2. 가이던스를 키우면 어떻게 되나 | X2. SD 1.5에서 CFG 1, 3, 5, 7.5, 12. 장면 12개, 시드 6개 | CLIP 점수는 23.0에서 3의 25.8까지 오른 뒤 멈춤. 다양성은 0.244에서 0.157로 계속 줄고, 12가 1보다 12개 장면 모두에서 낮음(p=0.001) |
| Q3. 강의 맥락을 넣으면 그림이 의도에 가까워지나 | X4 확장. 시나리오 42개, A(요청만)와 B(요청과 직전 발화, 현재 장) | 그림과 정답 장면의 CLIP 유사도가 B에서 평균 2.12 높음(95% CI 0.79~3.56, 순열검정 p=0.005, 그림 시드 6개). 무엇을 말하는지 되묻는 경우가 7번에서 0번으로 줄어듦 |

그 밖에 X1(샘플러와 스텝 수)과 X5(SD-Turbo에 약한 CFG를 켜서 가짜 글자를 줄일 수 있는지, 효과 없음)가 있습니다. 시나리오와 정답 장면은 생성 전에 커밋해 고정했습니다(커밋 `d1a4ce0`).

## 빠른 시작 (mock, 자격증명 불필요)

필요: Python 3.11 이상, Node 20 이상, [uv](https://docs.astral.sh/uv/)(또는 pip)

```bash
# 1) 백엔드
cd backend
uv venv --python 3.11 .venv && uv pip install -r requirements.txt --python .venv/bin/python
# 검증한 버전 그대로 설치하려면 requirements.txt 대신 requirements-lock.txt (로컬 그림 패키지 포함)
cp .env.example .env            # 기본값은 모두 mock
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# 2) 프런트엔드 (다른 터미널)
cd frontend
npm ci                           # package-lock.json 의 버전 그대로 설치
npm run dev                      # http://localhost:5173 (API와 WebSocket은 8000으로 프록시)
```

빌드한 프런트엔드를 백엔드가 직접 서빙하게 하려면 `cd frontend && npm run build` 후 http://127.0.0.1:8000 에 접속합니다.

mock 모드에서는 음성 구간 감지(VAD)까지만 동작하고 전사는 하지 않습니다. 대신 발표자 화면의 텍스트 입력에서 “발화로 입력”을 누르면 확정된 발화처럼 들어갑니다. `|`로 나누면 여러 STT 구간으로 들어갑니다(예: `다음 슬라이드에서는 | 과적합을 학생에 비유해 | 설명하겠습니다`).

## 실제 API로 실행

`backend/.env`에서 다음을 설정합니다.

```env
STT_PROVIDER=gemini
TEXT_PROVIDER=openai
IMAGE_PROVIDER=openai
OPENAI_API_KEY=...      # 직접 입력 (채팅이나 GitHub에 올리지 말 것)
GEMINI_API_KEY=...
```

- OpenAI 이미지 모델은 조직 인증(API Organization Verification)이 필요할 수 있습니다.
- 호출 비용은 ChatGPT나 Claude 구독과 별도인 API 사용료로 청구됩니다. 예상 비용은 [docs/model-cost-decision.md](docs/model-cost-decision.md)에 있습니다.
- 제공자를 하나만 바꿔도 됩니다. 예를 들어 `TEXT_PROVIDER=anthropic`만 켜고 STT와 이미지는 mock으로 둘 수 있습니다.
- 모델 ID, 이미지 크기와 품질, 타임아웃, 재시도 횟수, 단가는 모두 환경변수로 조정합니다([backend/.env.example](backend/.env.example)).
- 마이크는 `localhost` 또는 HTTPS에서만 동작합니다.

### 그림을 로컬 확산 모델로 만들기 (선택, API 비용 0)

```bash
cd backend && uv pip install -r requirements-local-image.txt --python .venv/bin/python
# .env: IMAGE_PROVIDER=local, LOCAL_IMAGE_MODEL=sd-turbo (또는 sd15)
```

- 공개 모델 SD-Turbo와 SD 1.5를 Apple Silicon(MPS)이나 CUDA에서 돌립니다. 첫 실행 때 가중치(각 약 2~2.5GB)를 내려받고, 서버 시작 직후 백그라운드에서 미리 불러옵니다.
- SD의 CLIP 텍스트 인코더는 77토큰까지만 읽습니다. 그래서 기획 단계의 긴 그림 묘사에서 장면을 문장 단위로 줄이고 짧은 화풍 문구를 붙여 보냅니다. “글자 넣지 말 것”은 negative prompt로 보내며, CFG를 쓰는 sd15에서만 효과가 있습니다.
- **디노이징 과정 보여 주기**: 생성 중에는 매 스텝 스케줄러가 계산하는 예측된 깨끗한 이미지(x̂₀)를 근사 색으로 그림 자리에 보여 주고, 완성 그림이 그 위로 서서히 덮입니다. SD-Turbo는 0.7초 안에 끝나 거의 보이지 않으므로, 과정을 보여 주려면 `LOCAL_IMAGE_MODEL=sd15`를 쓰세요.
- 라이선스: SD 1.5는 CreativeML OpenRAIL-M, SD-Turbo는 Stability AI 커뮤니티(비상업) 라이선스입니다. 수업 과제 용도로 사용합니다.

## 슬라이드 형태 (기획 단계에서 자동 선택)

요청 인식은 규칙 기반이고, 어떤 형태로 만들지는 기획 LLM이 요청과 최근 강의 내용을 보고 고릅니다. “그래프로”, “표로”, “비교해서”처럼 말하면 그 형태를 따릅니다. mock 모드에서만 단어 검사로 흉내 냅니다.

| 형태 | 언제 | 화면 | 이미지 생성 |
|---|---|---|---|
| 그림 | 비유, 상황, 사례 | 제목, 핵심 문장, 생성 이미지 | 함 |
| 수식 | 공식, 갱신 규칙, 정의 | 제목, 핵심 문장, KaTeX로 조판한 수식(1~3개)과 기호 설명 | 안 함 |
| 텍스트 | 목차, 요약, 정리 | 제목과 핵심 문장 (넓고 크게) | 안 함 |
| 좌우 비교 | A와 B, 장단점 | 두 카드(각 1~4개 항목)와 하단 핵심 요약 | 안 함 |
| 표 | 여러 항목을 여러 기준으로 정리 | 열 2~4개, 행 2~6개 표와 하단 핵심 요약 | 안 함 |
| 그래프 | 함수 모양, 변화, 수치 비교 | SVG 그래프(함수, 선, 막대), 출처 주석, 하단 핵심 요약 | 안 함 |

- 글자, 수식, 표, 그래프는 이미지 모델에 맡기지 않고 화면 부품으로 직접 그립니다. 이미지 모델은 글자 없는 설명 그림만 맡습니다.
- 수식은 KaTeX(`trust=false`)로 그리고, 발표자 화면의 “제목과 본문 수정”에서 LaTeX로 고칠 수 있습니다.
- 함수 그래프는 모델이 식(예: `1/(1+exp(-x))`)과 x 범위만 정하고, 좌표는 서버의 허용 목록 방식 수식 평가기(`app/chartmath.py`)가 계산합니다.
- 막대 그래프와 선 그래프는 강의에서 언급한 값이 아니면 “설명용 예시 값”이라는 주석이 반드시 붙습니다.

## 사용 흐름

1. 홈에서 강의 제목과 청중 수준을 입력하고 **세션 시작**을 누릅니다.
2. 발표자 화면에서 **청중 화면 열기**(별도 창)를 누르고, 필요하면 **전체 화면 발표**로 들어갑니다.
3. **마이크 시작**을 누르고 강의합니다. 자막은 임시 결과(회색)와 확정 결과로 나뉘어 표시됩니다.
4. 아래 표현 중 하나로 말합니다. 규칙 기반이라 ‘다음 슬라이드’, ‘다음 장’, ‘다음 페이지’, ‘다음으로’, ‘슬라이드 … 만들어 주세요’ 중 하나가 들어가야 합니다.
   - “다음 슬라이드에서는 ○○를 설명하겠습니다 / 살펴볼게요 / 알아보겠습니다 / 다뤄볼게요”
   - “다음 장에서는 ○○를 설명드리도록 하겠습니다”, “○○에 대해 말씀드리겠습니다”
   - “다음 장에는 ○○를 보여주세요”
   - “다음으로 ○○를 설명하겠습니다” (완료 표현이 같은 문장에 있을 때만. “다음으로 넘어가겠습니다”, “다음으로 중요한 점은”은 무시)
   - “○○ 슬라이드 부탁해요 / 만들어 주세요”, “슬라이드를 만들어 주세요. 주제는 ○○입니다”
   - 인식되지 않는 예: “이제 ○○로 넘어가 볼게요”, “그럼 ○○를 봅시다”

   말한 뒤에는 요청 확정, 텍스트 준비(미리보기 표시), 이미지 생성, 준비 완료 순서로 진행됩니다. 그동안 현재 장과 음성 인식은 그대로 유지됩니다.
5. **다음** 버튼, 오른쪽 방향키, `PageDown`, `Space`로 넘깁니다. 입력창에 포커스가 있으면 방향키로는 넘어가지 않습니다.
   - 전체 화면 발표 중에도 `M`(마이크 켜기와 끄기, 한글 입력 상태에서도 동작), `F`(전체 화면), `Esc`(나가기)로 조작할 수 있습니다.
   - 오른쪽 위의 작은 점이 마이크 상태입니다(초록은 듣는 중, 노랑은 연결 중, 빨강은 오류).
   - 그림이 있는 장은 그림을 기다리지 않고 넘길 수 있습니다(기본 켜짐). 그림 자리는 옅게 깜빡이다가 그림이 도착하면 서서히 나타납니다.
6. 생성이 실패하면 현재 장은 그대로 두고 **재시도** 또는 **이미지 없이 완료**를 고를 수 있습니다. 주제가 불분명하면 **입력 보완 필요** 카드에 주제를 입력합니다.
7. 세션은 SQLite와 이미지 파일로 저장됩니다. 홈의 저장된 세션 목록에서 다시 열어 발표할 수 있습니다.

## 테스트와 평가

```bash
cd backend && .venv/bin/python -m pytest -q          # 112개
cd frontend && npm run typecheck && npm run build
backend/.venv/bin/python eval/run_detection_eval.py   # 요청 감지 정확도 (라벨 60개, API 불필요)
backend/.venv/bin/python eval/check_providers.py --stt | --text | --image   # 제공자별 실제 연결 점검 (비용 발생)
backend/.venv/bin/python eval/latency_probe.py -n 5   # 전체 흐름 지연, 실패율, 비용 (비용 발생)
```

확산 모델 실험(로컬, 비용 0, 결과는 `eval/results/diffusion/<이름>/`):

- 저장소에는 기록과 점수(`runs.jsonl`, `scores.jsonl`, `per_scene.json`, `summary.md`)만 있고 그림 파일은 없습니다. 아래 명령은 그림부터 다시 그립니다.
- 새 폴더 이름(`x2_repro` 등)으로 돌리면 커밋된 결과를 덮어쓰지 않아서 나란히 비교할 수 있습니다.
- 시드와 설정은 최종 실험과 같습니다. X1은 시드 2개이고, X2, X3, X4는 시드 6개입니다. 다만 같은 시드라도 하드웨어(MPS, CUDA, CPU)와 라이브러리 버전에 따라 그림이 조금 달라질 수 있어서, 점수는 소수점 아래에서 다를 수 있습니다. 원래 결과는 Apple M5(MPS)에서 `requirements-lock.txt`의 버전으로 냈습니다.

```bash
cd backend && uv pip install -r requirements-local-image.txt --python .venv/bin/python && cd ..
E=eval/results/diffusion
# X1 샘플러와 스텝 (시드 2개)
backend/.venv/bin/python eval/diffusion/run_sweep.py --name x1_repro --model sd15 --schedulers ddpm ddim --steps 50 25 10 --cfg 7.5 --seeds 0 1
# X2 가이던스 (발표의 질문 2, 시드 6개)
backend/.venv/bin/python eval/diffusion/run_sweep.py --name x2_repro --model sd15 --schedulers ddim --steps 25 --cfg 1 3 5 7.5 12 --seeds 0 1 2 3 4 5
# X3 SD-Turbo (발표의 질문 1, 시드 6개)
backend/.venv/bin/python eval/diffusion/run_sweep.py --name x3_repro --model sd-turbo --steps 1 2 4 --cfg 0 --seeds 0 1 2 3 4 5
for d in x1_repro x2_repro x3_repro; do backend/.venv/bin/python eval/diffusion/score_clip.py $E/$d; done
# 같은 장면끼리 짝지은 비교: X2 이웃 조건끼리, 그리고 질문 1의 SD 1.5(가이던스 7.5) 대 SD-Turbo 2스텝
backend/.venv/bin/python eval/diffusion/paired_compare.py $E/x2_repro --chain
backend/.venv/bin/python eval/diffusion/paired_compare.py --across $E/x2_repro 'ddim|25|7.5' $E/x3_repro 'default|2|0'

# X4 강의 맥락 A/B (발표의 질문 3): 커밋된 기획 결과를 복사해 그림부터 다시 그립니다 (LLM 호출 없음, 비용 0)
mkdir -p $E/x4_repro && cp $E/x4_context_n42/plans.jsonl $E/x4_repro/
backend/.venv/bin/python eval/diffusion/run_x4_context.py render --out x4_repro --model sd-turbo --steps 2 --cfg 0 --seeds 0 1 2 3 4 5
backend/.venv/bin/python eval/diffusion/run_x4_context.py score --out x4_repro
# 기획부터 새로 하려면 plan 단계가 실제 기획 LLM을 부릅니다 (약 $0.03). 기존 plans.jsonl을 덮어쓰지 않게 새 폴더를 쓰세요.
# backend/.venv/bin/python eval/diffusion/run_x4_context.py plan --out x4_new
```

## 사용한 외부 모델과 라이브러리

모델을 새로 학습하거나 파인튜닝하지 않았습니다. 공개 모델과 API를 그대로 쓰고, 조건 설계, 감지 규칙, 프롬프트 조립, 미리보기, 실험 코드를 직접 만들었습니다.

| 쓰임 | 모델 / 라이브러리 | 방식 |
|---|---|---|
| 음성 인식 | Google Gemini `gemini-3.5-transcribe-live` (OpenAI STT도 지원) | API |
| 슬라이드 기획 LLM | OpenAI `gpt-6-luna` (Anthropic Claude도 지원) | API |
| 그림 (기본 설정) | OpenAI `gpt-image-2` (low) | API |
| 그림 (로컬 모드) | `stabilityai/sd-turbo`, `stable-diffusion-v1-5/stable-diffusion-v1-5` | Hugging Face diffusers, PyTorch |
| 실험 채점 | CLIP `openai/clip-vit-base-patch32` | Hugging Face transformers |
| 백엔드 | FastAPI, Uvicorn, Pydantic, websockets, OpenAI와 Anthropic SDK, NumPy, Pillow | Python |
| 프런트엔드 | React 18, Vite 5, TypeScript, KaTeX(수식) | Node |

- 정확한 버전은 `backend/requirements-lock.txt`와 `frontend/package-lock.json`에 있습니다.
- 모델 가중치는 각 모델 카드의 라이선스를 따릅니다(로컬 모드 절 참고).
- 맥락 실험(X4)의 강의 시나리오 42개는 AI 보조 도구와 함께 작성했고, 정답 장면은 생성 전에 git에 저장했습니다.

## 저장소 구조

```
backend/app/
  main.py          FastAPI: REST, WebSocket(/ws/sessions/{id}), 이미지 제공, 빌드된 프런트 서빙
  runtime.py       세션 런타임: 감지, 대기열, 기획, 이미지, 취소와 재시도, 자동 전환
  detector.py      규칙 기반 요청 감지 (여러 구간 누적, 부정, 인용, 모호, 끊김, 중복 방지)
  planner.py       맥락 기반 슬라이드 기획 프롬프트, 구조화 출력 검증과 제한적 복구, SD 프롬프트 조립
  stt_stream.py    오디오 형식 검증, 서버 VAD(20ms RMS), STT 중계, 발화 종료 추정
  chartmath.py     그래프 좌표를 계산하는 허용 목록 방식 수식 평가기
  providers/       어댑터: gemini_stt, openai_stt, openai_text, anthropic_text, openai_image, local_image, mock
  db.py            SQLite (세션, 확정 발화, 슬라이드, 작업, 사용량). 원시 음성은 저장하지 않음
  metrics.py       구간별 지연 통계, 실패율, 비용 추정
backend/tests/     자동 테스트 112개
backend/requirements*.txt  의존성 (lock 은 검증한 환경의 정확한 버전)
frontend/src/
  pages/           Presenter.tsx(발표자 화면), Audience.tsx(청중 화면), Home.tsx(세션 목록)
  components/      SlideView.tsx, Visuals.tsx: 구조화 데이터를 고정 React 템플릿으로 그림 (AI가 만든 HTML이나 JS는 실행하지 않음)
  audio/mic.ts     마이크 입력을 PCM16으로 리샘플링 (public/pcm-worklet.js)
eval/              감지 평가 데이터, 맥락 시나리오, 실험 스크립트(diffusion/), 결과(results/)
docs/              설계, 실험, 측정 결과, 발표 자료(presentation/), 쉬운 설명서(explainer/)
```

## 문서

- [docs/diffusion-experiments.md](docs/diffusion-experiments.md): 확산 모델 비교 실험 X1~X5의 조건, 결과, 한계
- [docs/results.md](docs/results.md): 자동 테스트, 실제 API 점검, 감지 평가, 측정 결과
- [docs/architecture.md](docs/architecture.md): 구조, 데이터 흐름, 상태 관리, 시간 측정 방법
- [docs/model-cost-decision.md](docs/model-cost-decision.md): 모델 선택 근거, 과금 경로, 예산 가정
- [docs/real-api-testing.md](docs/real-api-testing.md): 실제 API 테스트 절차
- [docs/lecture-scenarios.md](docs/lecture-scenarios.md), [docs/demo-script.md](docs/demo-script.md): 예시 강의 시나리오, 초기 시연 대본
- [docs/presentation/](docs/presentation/): 기말 발표 덱 생성 스크립트(`build_deck.js`), 대본(`script.md`), 발표 준비 해설서
- [docs/DEVLOG.md](docs/DEVLOG.md): 날짜별 변경 사항과 결정, 검증 기록

## 알려진 한계

- SD-Turbo는 종이, 간판, 화면이 나오는 장면에 의미 없는 가짜 글자를 그립니다(약 34장 중 9장). 프롬프트 규칙으로는 줄지 않았습니다.
- 그림 평가는 CLIP 점수 하나뿐이고, 감지 평가 문장과 맥락 시나리오는 개발 쪽에서 직접 만들었습니다. 사람 블라인드 평가는 하지 않았습니다.
- 장 전체 시간은 로컬 8회, 이미지 API 4회만 반복 측정했습니다.
- 단일 프로세스와 메모리 대기열을 쓰고 인증이 없습니다. `127.0.0.1`에 바인딩해 개인 환경에서만 사용하세요.
