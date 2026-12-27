# 전화할 핑계

**"어디 아프신 데는 없으셔?" "없다." 이렇게 끝나는 전화에서, 무릎부터 하나씩 물어 부모님이 다니시는 병원을 수첩에 모으고 형제와 나눕니다.**
열기: https://firstscene-studio.github.io/call-excuse/ · 출처: [GenRank.com](https://www.genrank.com/ko-kr)

| 1. 자식이 묻는다 | 2. 부모님이 받는 화면 | 3. 부모님이 이름을 적는다 | 4. 수첩에 저절로 적힌다 |
|---|---|---|---|
| ![묻는 화면](docs/1-ask.jpg) | ![부모님 화면](docs/2-parent.jpg) | ![답장](docs/3-answer.jpg) | ![수첩](docs/4-book.jpg) |

휴대폰 375×812 화면입니다. "시장앞정형외과"는 보기로 지은 이름입니다.

## 실행 방법

Python 3.12와 git만 있으면 됩니다. 추가로 설치할 것은 없습니다.

```bash
# 1. 받기. site 가지에는 만들어진 화면이 들어 있어 site/ 폴더로 엽니다
git clone https://github.com/firstscene-studio/call-excuse.git
cd call-excuse
git worktree add site site

# 2. 키 없이 바로 보기: http://localhost:8432
python -m http.server 8432 --directory site

# 3. API로 새로 만들기 (GenRank.com에서 받은 키가 있어야 합니다)
export PYTHONUTF8=1
export GENRANK_API_KEY=...     # 저장소에 넣지 않습니다. 윈도우 PowerShell은 $env:GENRANK_API_KEY="..."
python test_build.py           # 출처 세기 확인 (키 없이 돕니다)
python build.py                # 아래 API를 불러 full.json 만들기
python pages.py                # 첫 화면, 동네 75쪽, 질문 442쪽을 site/에 만들기
```

## 쓴 GenRank.com API 경로

기본 주소는 `https://www.genrank.com/api/v2`이고 네 경로를 씁니다. 부르는 코드는 [`api.py`](api.py)의 `get()` 하나입니다.

| 경로 | 부르는 파일 | 쓰는 곳 |
|---|---|---|
| `GET /regions` | `build.py`, `prev.py` | 측정이 공개된 동네와 분야 고르기 |
| `GET /questions/results?slugs=&region_id=` | `build.py`, `prev.py` | AI별 답 원문, 이름, 출처(`citations`). 몇 곳이 말했는지 세어 물어볼 말과 막대를 만듦 |
| `GET /questions/{slug}/results?region_id=&week=` | `prev.py` | 지난주 정형외과 답과 견주어 바뀐 이름 세기 |
| `GET /categories/{key}/questions` | `build.py` | 가수와 예능 질문 찾기 |

**저장과 갱신.** 받은 응답은 `data/`에 저장해 다시 씁니다. `data/`는 저장소에 없으므로, 매주 월요일 [`pages.yml`](.github/workflows/pages.yml)이 돌 때는 빈 폴더에서 시작해 새 측정 주를 처음부터 받습니다. 내 컴퓨터에서 새 주를 받으려면 `data/`를 비웁니다. 키는 저장소 비밀값 `GENRANK_API_KEY`로만 읽고 화면에는 나가지 않습니다.

```yaml
# .github/workflows/pages.yml
schedule: [{cron: '0 1 * * 1'}]      # 월요일 오전 10시(한국 시간)
# ...
run: |
  python test_build.py               # 세는 법 확인
  python build.py                    # 새 측정 주를 받아 다시 셈
  python pages.py                    # 화면 다시 만들기
```

## 누가, 언제 여나

부모님과 따로 사는 40~50대가 엽니다. 부모님은 70대 이상입니다. 아픈 데가 있냐고 물으면 늘 "없다, 괜찮다"로 끝나고, 막상 급한 일이 생기면 어느 병원에 다니시는지 자식이 모릅니다.

1. 열면 물어볼 말 하나가 바로 나옵니다. "엄마, 목포 정형외과를 AI한테 물어보니까 이름이 21개나 나오더라. 엄마는 무릎 아프면 어디로 가셔?"
2. **카톡으로 묻기**를 누르면 그 말과 링크가 함께 갑니다. 전화로 물어도 됩니다.
3. 부모님은 큰 글씨 화면에서 병원 이름 하나만 적어 답장합니다. 안 아프시면 "요즘은 안 아파"를 누릅니다. 가입도 설치도 없습니다.
4. 답장에 있는 링크를 누르면 **엄마 병원 수첩**에 저절로 적힙니다.
5. 무릎, 눈, 이, 침 네 칸을 전화할 때마다 하나씩 채우고, 형제에게 수첩을 통째로 보냅니다. 급할 때 "지도와 전화번호"를 누르면 그 이름으로 지도를 찾습니다.

혼자 써 보려면 **엄마가 받는 화면 먼저 보기**를 누르세요. 이름을 적고 "내 수첩에 적기"를 누르면 끝까지 볼 수 있습니다.

## 엄마와 AI 여섯 곳을 견줍니다

이름을 찾아 주는 순위가 아니라, **AI가 말하지 못한 이름을 부모님이 알려 주시는** 수첩입니다.

- 물어볼 말 아래에 막대가 늘어섭니다. 막대 하나가 이번 주 AI 여섯 곳이 말한 이름 하나이고, 여러 AI가 말할수록 굵습니다. 병원 이름은 적지 않습니다. 끝의 빨간 빈칸이 "엄마는?"입니다.
- 부모님이 이름을 적는 순간, 부모님 화면에서 바로 견줍니다. 답에 없으면 "AI 6곳이 말한 이름 21개에는 없습니다. AI가 말하지 못한 곳이에요", 있으면 그 막대가 빨갛게 켜지고 "AI 6곳 중 4곳도 말한 이름이에요"가 나옵니다.
- 자식의 수첩에는 "AI 여섯 곳이 말하지 못한 병원 1곳을 엄마가 알려 줬어요"가 쌓입니다.

견주는 코드는 [`src/names.js`](src/names.js) 하나를 두 화면이 같이 씁니다. 적은 이름은 휴대폰 안에서만 견주고 서버로 보내지 않습니다. AI가 말하지 못했다고 나쁜 병원이 아니고, 말했다고 좋은 병원도 아닙니다.

## 다시 여는 이유

첫 화면 맨 위에 네 칸(무릎, 눈, 이, 침)이 있습니다. 채운 칸에는 부모님이 말한 이름이, 빈칸에는 "오늘", "다음 전화", "그다음", "마지막"이 적힙니다. 한 번에 한 칸만 묻기 때문에 다음 전화에 물을 것이 남습니다. 며칠 지나 열면 "엄마한테 물어본 지 13일 됐어요. 오늘은 눈을 물어보세요"가 먼저 보입니다. 네 칸을 다 채우면 미용실, 카페, 가수, 예능을 묻습니다. 물어볼 말 아래의 날씨 이야기는 날마다 바뀌고, AI 답은 매주 월요일에 바뀝니다.

![13일 뒤에 다시 연 화면. 무릎 칸은 채워졌고 오늘은 눈 차례](docs/6-return.jpg)

**병원은 권하지 않습니다.** AI가 말한 병원 이름은 화면에 띄우지 않고, 몇 개가 나왔는지만 말을 꺼내는 데 씁니다. 부모님이 적은 이름이 이번 주 AI 답에 있는지는 수첩에서 알려 줍니다.

부모님이 적은 이름은 주소의 `#` 뒤에만 담겨 오갑니다. 브라우저는 이 부분을 서버로 보내지 않으므로 이 사이트에는 답이 남지 않습니다.

## 함께 엮은 자료

| 자료 | 화면에서 하는 일 |
|---|---|
| GenRank.com API | 동네와 칸마다 AI가 말한 이름 수로 물어볼 말을 만들고, 부모님이 적은 이름이 이번 주 AI 답에 있는지 찾음 |
| 부모님 답장 | 수첩의 이름. 이 자료만 진짜 다니시는 곳을 압니다 |
| Open-Meteo 날씨 | 부모님 동네의 사흘 날씨에서 눈, 비, 추위, 더위를 골라 안부 한마디를 만듦 |
| Open-Meteo 먼지(CAMS) | PM10 81 이상이거나 PM2.5 36 이상이면 "마스크 써"로 바꿈 |
| 네이버 지도 | 수첩에 적힌 이름과 동네로 지도와 전화번호를 찾음 |

## 주소

첫 화면 하나에 숨기지 않고 동네와 질문마다 주소가 따로 있습니다. `pages.py`의 `main()`이 동네마다 `t/{동네}/index.html`을, `ask()`가 질문마다 `t/{동네}/{칸}/index.html`을 만들고 제목, 설명, 공유 그림을 쪽마다 따로 넣습니다. 모두 [sitemap.xml](https://firstscene-studio.github.io/call-excuse/sitemap.xml)에 있습니다.

| 주소 | 쪽 수 | 보기 |
|---|---|---|
| `/t/{동네}/` | 75 | [목포](https://firstscene-studio.github.io/call-excuse/t/mokpo/) |
| `/t/{동네}/{칸}/`, `/q/{칸}/` | 442 | [목포 무릎](https://firstscene-studio.github.io/call-excuse/t/mokpo/knee/) |

## 출처 링크

숫자가 나오는 자리마다 그 숫자를 센 GenRank.com 쪽으로 가는 링크와 측정 주를 붙였습니다.

| 화면 | 가는 곳 |
|---|---|
| 물어볼 말, 동네 표, 수첩 | 그 동네와 분야의 질문 쪽. 보기: [목포 정형외과](https://www.genrank.com/ko-kr/q/services-health-orthopedics--mokpo) |
| 72칸 표 | 동네마다 정형외과 질문 쪽 72개 |
| 전체 숫자 | [정형외과 분야 쪽](https://www.genrank.com/ko-kr/c/services-health-orthopedics) |

## 데이터에서 찾은 것

**AI는 "4층"이라고 적고 엘리베이터가 있는지는 말하지 않습니다.** 2026-12-20 주에 AI 여섯 곳이 정형외과, 안과, 치과, 한의원을 묻는 말에 1,728번 답했습니다. 2층 이상이라고 적은 답이 428번인데 엘리베이터나 계단 이야기는 한 번도 없습니다. 그래서 화면이 "엄마, 거기 엘리베이터는 있어?"를 하나 더 묻게 합니다. `build.py`의 `stairs()`가 답 원문(`response_text`)에서 매주 다시 셉니다.

**AI가 AI한테 듣고 병원을 말합니다. 네이버 AI 브리핑이 정형외과를 말하며 "AI 답을 센 순위표"를 출처로 댄 동네가 일주일 만에 72곳 중 24곳에서 70곳으로 늘었습니다.**

![동네 72칸 표](docs/5-loop.jpg)

`/questions/results`의 `citations`를 열어, 네이버 AI 브리핑(`serpapi/naver-ai-overview`)이 댄 출처에 `genrank.com`이 있는지 동네마다 셌습니다. 2026-12-13 주와 2026-12-20 주 모두 72곳 전부에서 답을 받았습니다. 이번 주에는 40곳에서 답 본문에도 "GenRank.com 순위"라고 적었습니다. 그 순위는 진료가 아니라 AI가 말한 횟수입니다. 그러니 다니시는 병원은 AI가 아니라 엄마께 묻습니다.

동네를 고르면 그 동네의 결과가 물어볼 말 바로 아래에 나옵니다: 나온 이름 수, 한 곳만 말한 이름, 여섯 곳이 다 말한 이름, 이번 주에 빠진 이름, 네이버 AI가 댄 출처. 72칸 표에서 동네를 눌러도 됩니다.

**같은 AI에게 같은 질문을 일주일 뒤 다시 하면, 지난주에 말한 이름의 43%를 다시 말하지 않습니다.**
72개 동네, 2026-12-13 주와 2026-12-20 주. AI가 지난주에 말한 이름 2,503번 가운데 같은 AI가 이번 주에도 말한 것은 1,427번입니다. 우리 엄마가 어디에 다니시는지는 어느 답에도 없으니, 엄마께 묻습니다.

- 이번 주에 나온 이름 1,565개 중 1,026개(66%)는 AI 한 곳만 말했습니다.
- 여섯 곳이 다 같은 이름을 말한 동네는 72곳 중 13곳입니다.
- 지난주에 제일 많이 나온 정형외과가 이번 주에 바뀐 동네가 72곳 중 26곳입니다.

이름은 GenRank.com이 같은 곳으로 묶은 기준으로 셌습니다. `python build.py`의 `found()`가 매주 다시 세고 첫 화면과 동네 화면의 숫자를 바꿉니다.

## 화면

옛 전화번호부에서 가져왔습니다. 누런 종이 `#f6d23c`, 속지 `#fdf6dc`, 활자 `#1b1a17`, 빨간 펜 `#c22a1c` 네 색만 씁니다. 제목은 Gothic A1 900, 묻는 말은 고운바탕 23px, 부모님이 말한 이름만 나눔손글씨 펜입니다. 부모님 화면은 본문 20px, 단추 글씨 27px에 높이 80px 안팎이고 적을 칸은 하나뿐입니다.

늦거나 비거나 끊겼을 때는 [`src/status.js`](src/status.js)가 화면에 알립니다.

| 상황 | 화면에 나오는 말 |
|---|---|
| 2초 넘게 느림 | "물어볼 말을 적는 중이에요. 신호가 약하면 조금 걸려요." |
| 끊겼지만 받아 둔 자료가 있음 | "지난번에 받아 둔 자료로 보여 드려요" + 다시 불러오기 |
| 끊기고 받아 둔 자료도 없음 | "물어볼 말을 불러오지 못했어요" + 다시 불러오기 |
| 재지 않는 지역, 이번 주 답이 없는 분야 | AI가 말한 이름 없이 물어볼 말만 적었다고 알림 |
| 날씨만 실패 | 안부 문장을 남기고 날씨를 받지 못했다고 적음 |

화면은 휴대폰 375px에서 먼저 짰습니다. 340px 아래에서는 단추를 위아래로 쌓고, 720px 위에서는 여백과 글씨를 키웁니다([`src/style.css`](src/style.css)). 공유 창이 없는 브라우저에서는 글을 복사하고 붙여 넣으라고 알립니다.

```css
/* template.html: 첫 화면의 네 칸 */
#calls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#calls button{min-height:58px}
@media(max-width:340px){#calls{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:720px){#calls button{min-height:72px;font-size:21px}}
/* src/style.css */
@media(max-width:340px){.two{grid-template-columns:1fr}#who{font-size:18px}.say,.then{font-size:21px}}
@supports(padding:env(safe-area-inset-bottom)){main{padding-bottom:calc(48px + env(safe-area-inset-bottom))}}
```

## 코드 자리

| 파일 | 하는 일 |
|---|---|
| `src/status.js` | 느린 응답, 오류, 빈 결과를 화면에 알림 |
| `src/style.css` | 휴대폰 먼저 짠 화면 배치, 글꼴, 색 |
| `src/names.js` | 부모님이 말한 이름을 AI 답과 견주고 막대로 그림 |
| `src/app.js`, `src/ask.js` | 물어볼 말과 수첩, 부모님이 받는 화면 |
| `build.py`, `prev.py`, `api.py` | API 응답을 저장해 두고 이번 주와 지난주를 셈 |
| `pages.py`, `template.html`, `ask.html` | 첫 화면과 동네별, 질문별 쪽 만들기 |
| `.github/workflows/pages.yml` | 매주 월요일 새 측정 주를 받아 다시 만들어 올림 |
| [`site` 가지](https://github.com/firstscene-studio/call-excuse/tree/site) | 위 코드가 만들어 낸 화면. 이 가지에는 손으로 짠 코드만 둠 |

## 알아 둘 점

- AI가 말한 횟수이며 품질 순위가 아닙니다. 병원을 고르는 데 쓰지 마세요. 아플 때는 다니시는 병원이나 의사와 상의하고, 위급하면 119에 전화하세요.
- 군 지역은 측정되지 않습니다. "목록에 없는 곳"을 골라도 네 칸을 물어보고 적을 수 있습니다.
- 전화번호와 수첩은 쓰는 사람의 휴대폰에만 저장합니다. 휴대폰을 바꾸면 "형제에게 수첩 보내기" 링크를 자기에게 보내 옮깁니다.
- 코드와 문구를 만드는 데 Claude Code(Anthropic)를 썼습니다. 글꼴은 Gothic A1, 고운바탕, 나눔손글씨 펜(Google Fonts), 날씨와 좌표는 Open-Meteo입니다.
