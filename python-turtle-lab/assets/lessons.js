/* ===== 수업 자료(레슨) 정의 =====
   각 도구(tool)는 코드 뼈대(code), 정답(solution), 그리고 미션 체크(steps)를 가집니다.
   steps[].test 는 '주석을 뺀 코드'에 적용되는 정규식 문자열입니다.
*/
window.LESSONS = [
  /* ─────────────────────────── 자유 연습 ─────────────────────────── */
  {
    id: 'free',
    badge: '🧪',
    name: '자유 연습',
    sub: '빈 에디터',
    stage: 0,
    intro: '정해진 미션 없이 마음대로! print()로 글자를 찍어 보고, 터틀도 움직여 보세요.',
    tools: [
      {
        id: 'free-hello',
        emoji: '👋',
        name: 'Hello Python',
        sub: 'print 첫걸음',
        file: 'hello.py',
        tip: 'print()는 괄호 안의 내용을 아래 콘솔 창에 보여 줘요. 따옴표 안은 글자(문자열)예요.',
        code:
`# 👋 파이썬에게 인사를 해 봐요!

print("Hello Python")
print("안녕, 나는 중학생!")
`,
        solution:
`print("Hello Python")
print("안녕, 나는 중학생!")
`,
        steps: []
      },
      {
        id: 'free-turtle',
        emoji: '🐢',
        name: '터틀 시작',
        sub: '거북이 3줄',
        file: 'turtle_basic.py',
        tip: 'import turtle 로 거북이를 불러오고, t = turtle.Turtle() 로 내 거북이를 만들어요. 명령은 t. 뒤에 붙여요.',
        code:
`import turtle

t = turtle.Turtle()
t.shape("turtle")
t.forward(100)
t.right(90)
t.forward(100)
`,
        solution:
`import turtle

t = turtle.Turtle()
t.shape("turtle")
t.forward(100)
t.right(90)
t.forward(100)
`,
        steps: []
      },
      {
        id: 'free-blank',
        emoji: '📄',
        name: '빈 종이',
        sub: '완전 자유',
        file: 'my_code.py',
        tip: '아무것도 없는 종이예요. 하고 싶은 걸 직접 써 보세요. 막히면 오른쪽 위 [📖 명령어 사전]을 열어 보세요.',
        code:
`# 여기에 자유롭게 코드를 써 보세요.

`,
        solution:
`# 여기에 자유롭게 코드를 써 보세요.

`,
        steps: []
      }
    ]
  },

  /* ─────────────────────────── 1단계 · 도형 마스터 ─────────────────────────── */
  {
    id: 's1',
    badge: '1',
    name: '도형 마스터',
    sub: '원·사각형·삼각형·별',
    stage: 1,
    intro: '거북이에게 명령을 내려 도형을 그려요. 설명을 읽고 ← 빈 줄에 코드를 채운 뒤 실행해 보세요!',
    tools: [
      {
        id: 's1-circle',
        emoji: '⭕',
        name: '원',
        sub: '반지름 80',
        file: '원그리기.py',
        tip: 't.circle(반지름) 은 지금 있는 자리에서 원을 그려요. 숫자가 클수록 큰 원이 돼요.',
        code:
`import turtle

t = turtle.Turtle()
t.speed(0)

# ① 펜 굵기를 4로 정해 보세요


# ② 펜 색을 "tomato"로 바꿔 보세요


# ③ 반지름이 80인 원을 그려 보세요

`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)

t.pensize(4)
t.color("tomato")
t.circle(80)
`,
        steps: [
          { text: '펜 굵기를 4로 정했나요?', cmd: 't.pensize(4)', test: 'pensize\\s*\\(\\s*4\\s*\\)' },
          { text: '펜 색을 tomato로 바꿨나요?', cmd: 't.color("tomato")', test: 'color\\s*\\(\\s*["\'](?:tomato|#ff6347)["\']' },
          { text: '반지름 80짜리 원을 그렸나요?', cmd: 't.circle(80)', test: 'circle\\s*\\(\\s*80\\s*\\)' }
        ]
      },
      {
        id: 's1-square',
        emoji: '🟦',
        name: '사각형',
        sub: '한 변 150',
        file: '사각형그리기.py',
        tip: '정사각형은 "앞으로 150 → 왼쪽으로 90도"를 4번 반복하면 완성! 각도 90도의 합이 360도라 딱 맞아요.',
        code:
`import turtle

t = turtle.Turtle()
t.speed(0)

# ① 펜 색을 "steelblue"로 바꿔 보세요


# ② 정사각형은 앞으로 150 · 왼쪽으로 90도를 4번 반복해요
for i in range(____):
    t.forward(____)
    t.left(____)
`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)

t.color("steelblue")
for i in range(4):
    t.forward(150)
    t.left(90)
`,
        steps: [
          { text: '펜 색을 steelblue로 바꿨나요?', cmd: 't.color("steelblue")', test: 'color\\s*\\(\\s*["\'](?:steelblue|#4682b4)["\']' },
          { text: '4번 반복했나요?', cmd: 'for i in range(4):', test: 'range\\s*\\(\\s*4\\s*\\)' },
          { text: '한 변을 150만큼 그었나요?', cmd: 't.forward(150)', test: 'forward\\s*\\(\\s*150\\s*\\)' },
          { text: '90도씩 꺾었나요?', cmd: 't.left(90)', test: '(?:left|right)\\s*\\(\\s*90\\s*\\)' }
        ]
      },
      {
        id: 's1-triangle',
        emoji: '🔺',
        name: '삼각형',
        sub: '한 변 180',
        file: '삼각형그리기.py',
        tip: '삼각형은 3번 꺾어요. 바깥각이 120도라서 120 × 3 = 360도! (정삼각형의 안쪽 각은 60도예요)',
        code:
`import turtle

t = turtle.Turtle()
t.speed(0)

# ① 펜 색을 "seagreen"으로 바꿔 보세요


# ② 앞으로 180 · 왼쪽으로 120도를 3번 반복해요
for i in range(____):
    t.forward(____)
    t.left(____)
`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)

t.color("seagreen")
for i in range(3):
    t.forward(180)
    t.left(120)
`,
        steps: [
          { text: '펜 색을 seagreen으로 바꿨나요?', cmd: 't.color("seagreen")', test: 'color\\s*\\(\\s*["\'](?:seagreen|#2e8b57)["\']' },
          { text: '3번 반복했나요?', cmd: 'for i in range(3):', test: 'range\\s*\\(\\s*3\\s*\\)' },
          { text: '한 변을 180만큼 그었나요?', cmd: 't.forward(180)', test: 'forward\\s*\\(\\s*180\\s*\\)' },
          { text: '120도씩 꺾었나요?', cmd: 't.left(120)', test: '(?:left|right)\\s*\\(\\s*120\\s*\\)' }
        ]
      },
      {
        id: 's1-star',
        emoji: '⭐',
        name: '별',
        sub: '오각별',
        file: '별그리기.py',
        tip: '별은 뾰족한 길을 한 번에 그어요. 앞으로 160, 오른쪽으로 144도를 5번 반복하면 5개의 뾰족한 별이 돼요.',
        code:
`import turtle

t = turtle.Turtle()
t.speed(0)

# ① 펜 색을 "gold"로 바꿔 보세요


# ② 앞으로 160 · 오른쪽으로 144도를 5번 반복해요
for i in range(____):
    t.forward(____)
    t.right(____)
`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)

t.color("gold")
for i in range(5):
    t.forward(160)
    t.right(144)
`,
        steps: [
          { text: '펜 색을 gold로 바꿨나요?', cmd: 't.color("gold")', test: 'color\\s*\\(\\s*["\'](?:gold|#ffd700)["\']' },
          { text: '5번 반복했나요?', cmd: 'for i in range(5):', test: 'range\\s*\\(\\s*5\\s*\\)' },
          { text: '한 변을 160만큼 그었나요?', cmd: 't.forward(160)', test: 'forward\\s*\\(\\s*160\\s*\\)' },
          { text: '144도씩 꺾었나요?', cmd: 't.right(144)', test: '(?:left|right)\\s*\\(\\s*144\\s*\\)' }
        ]
      }
    ]
  },

  /* ─────────────────────────── 2단계 · 반복 & 색상 아티스트 ─────────────────────────── */
  {
    id: 's2',
    badge: '2',
    name: '반복 아티스트',
    sub: 'for · 색상 · 움직임',
    stage: 2,
    intro: 'for 반복문으로 같은 일을 여러 번! 색 목록에서 색을 꺼내 쓰면 금세 예술 작품이 돼요.',
    tools: [
      {
        id: 's2-flower',
        emoji: '🌺',
        name: '무지개 꽃',
        sub: '원 6개 회전',
        file: '무지개꽃.py',
        tip: 'colors 목록에 색 이름을 담아 두고, 반복하면서 하나씩 꺼내 써요. colors[0]은 red, colors[1]은 orange …',
        code:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.pensize(3)

colors = ["red", "orange", "gold", "limegreen", "skyblue", "violet"]

# 색을 하나씩 꺼내 6개의 꽃잎을 그려요
for i in range(____):
    t.color(colors[____])
    t.circle(____)
    t.right(____)
`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.pensize(3)

colors = ["red", "orange", "gold", "limegreen", "skyblue", "violet"]

for i in range(6):
    t.color(colors[i])
    t.circle(90)
    t.right(60)
`,
        steps: [
          { text: '6번 반복했나요?', cmd: 'for i in range(6):', test: 'range\\s*\\(\\s*6\\s*\\)' },
          { text: '색 목록에서 색을 꺼냈나요?', cmd: 't.color(colors[i])', test: 'colors\\s*\\[\\s*i\\s*\\]' },
          { text: '반지름 90 원을 그렸나요?', cmd: 't.circle(90)', test: 'circle\\s*\\(\\s*90\\s*\\)' },
          { text: '한 번에 60도씩 돌았나요?', cmd: 't.right(60)', test: '(?:left|right)\\s*\\(\\s*60\\s*\\)' }
        ]
      },
      {
        id: 's2-burst',
        emoji: '🎆',
        name: '색깔 불꽃',
        sub: '점점 길게',
        file: '색깔불꽃.py',
        tip: 'i는 0,1,2… 로 커져요. 그래서 i * 12 를 쓰면 선이 점점 길어져요. 한 번에 30도씩 돌면 12개의 선이 둥글게 감기며 불꽃처럼 펼쳐져요. 색은 i % 5 로 5가지가 돌아가요.',
        code:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.pensize(2)

colors = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#da77f2"]

# 12개의 선을 점점 길게, 색을 바꿔 가며 그려요
for i in range(____):
    t.color(colors[i % ____])
    t.forward(20 + i * ____)
    t.right(____)
`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.pensize(2)

colors = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#da77f2"]

for i in range(12):
    t.color(colors[i % 5])
    t.forward(20 + i * 12)
    t.right(30)
`,
        steps: [
          { text: '12번 반복했나요?', cmd: 'for i in range(12):', test: 'range\\s*\\(\\s*12\\s*\\)' },
          { text: '색 5가지가 돌아가게 했나요?', cmd: 't.color(colors[i % 5])', test: 'i\\s*%\\s*5' },
          { text: '선이 점점 길어지나요? (i * 12)', cmd: 't.forward(20 + i * 12)', test: 'forward\\s*\\(\\s*20\\s*\\+\\s*i\\s*\\*\\s*12\\s*\\)' },
          { text: '30도씩 꺾었나요?', cmd: 't.right(30)', test: '(?:left|right)\\s*\\(\\s*30\\s*\\)' }
        ]
      },
      {
        id: 's2-maze',
        emoji: '🌀',
        name: '무지개 미로',
        sub: '네모 나선',
        file: '무지개미로.py',
        tip: '한 번 돌 때마다 선이 조금씩 길어져요(i * 12). 네 번 꺾으면 다시 같은 방향! 그래서 나선 모양이 돼요.',
        code:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.pensize(2)

colors = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#da77f2", "#ffa94d"]

# 네모가 점점 커지며 돌아가는 미로!
for i in range(____):
    t.color(colors[i % 6])
    t.forward(i * ____)
    t.left(90)
`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.pensize(2)

colors = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#da77f2", "#ffa94d"]

for i in range(24):
    t.color(colors[i % 6])
    t.forward(i * 12)
    t.left(90)
`,
        steps: [
          { text: '24번 반복했나요?', cmd: 'for i in range(24):', test: 'range\\s*\\(\\s*24\\s*\\)' },
          { text: '한 변이 점점 길어지나요? (i * 12)', cmd: 't.forward(i * 12)', test: 'forward\\s*\\(\\s*i\\s*\\*\\s*12\\s*\\)' },
          { text: '90도씩 꺾었나요?', cmd: 't.left(90)', test: '(?:left|right)\\s*\\(\\s*90\\s*\\)' }
        ]
      },
      {
        id: 's2-spiro',
        emoji: '🌸',
        name: '스피로그래프',
        sub: '돌리고 또 돌리기',
        file: '스피로그래프.py',
        tip: '스피로그래프란? 원을 중심에서 조금씩 돌리며 반복해 꽃무늬를 만드는 기하학 원리예요. (자로 돌리는 그 장난감!)',
        code:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.pensize(2)

colors = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#da77f2", "#ffa94d"]

# 원을 조금씩 돌려 가며 36번 그려요
for i in range(____):
    t.color(colors[i % 6])
    t.circle(____)
    t.right(____)
`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.pensize(2)

colors = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#da77f2", "#ffa94d"]

for i in range(36):
    t.color(colors[i % 6])
    t.circle(100)
    t.right(10)
`,
        steps: [
          { text: '36번 반복했나요?', cmd: 'for i in range(36):', test: 'range\\s*\\(\\s*36\\s*\\)' },
          { text: '반지름 100 원을 그렸나요?', cmd: 't.circle(100)', test: 'circle\\s*\\(\\s*100\\s*\\)' },
          { text: '한 번에 10도씩 돌았나요?', cmd: 't.right(10)', test: '(?:left|right)\\s*\\(\\s*10\\s*\\)' }
        ]
      }
    ]
  },

  /* ─────────────────────────── 3단계 · 타로카드 명함 ─────────────────────────── */
  {
    id: 's3',
    badge: '3',
    name: '타로 명함',
    sub: '최종 미션',
    stage: 3,
    intro: '테두리 → 회사명 → 도형 → 닉네임 → 학교-반번호이름 순서로 나만의 타로카드 명함을 완성해요. ____ 빈칸을 모두 채우면 클리어!',
    tools: [
      {
        id: 's3-card',
        emoji: '🎴',
        name: '타로카드 명함',
        sub: '5단계 완성',
        file: '타로명함.py',
        tip: '카드는 위에서부터 차례대로 만들어요. write()는 글자를, circle()은 가운데 도형을 담당해요.',
        code:
`import turtle

# 🎴 나만의 타로카드 명함: 위에서부터 차례대로 채워요!
t = turtle.Turtle()
t.speed(0)
t.hideturtle()

# ══════ 1단계 · 테두리 ══════
# 카드 액자 (금색 테두리 + 밤하늘 배경)
t.penup()
t.goto(-170, -240)
t.pendown()
t.pensize(6)
t.pencolor("#d4af37")
t.fillcolor("#1b1b2f")
t.begin_fill()
for i in range(2):
    t.forward(340)
    t.left(90)
    t.forward(480)
    t.left(90)
t.end_fill()

# ══════ 2단계 · 상단 회사명 ══════
t.penup()
t.goto(0, 165)
t.color("#f2d98d")
t.write("____", align="center", font=("Arial", 24, "bold"))

# ══════ 3단계 · 가운데 도형 ══════
t.goto(0, -25)
t.pendown()
t.pensize(5)
t.pencolor("____")
t.fillcolor("____")
t.begin_fill()
t.circle(65)
t.end_fill()

# ══════ 4단계 · 닉네임 ══════
t.penup()
t.goto(0, -95)
t.color("white")
t.write("____", align="center", font=("Arial", 22, "bold"))

# ══════ 5단계 · 학교-반번호이름 ══════
t.goto(0, -205)
t.color("#9aa4c7")
t.write("____", align="center", font=("Arial", 15, "normal"))
`,
        solution:
`import turtle

t = turtle.Turtle()
t.speed(0)
t.hideturtle()

# ══════ 1단계 · 테두리 ══════
t.penup()
t.goto(-170, -240)
t.pendown()
t.pensize(6)
t.pencolor("#d4af37")
t.fillcolor("#1b1b2f")
t.begin_fill()
for i in range(2):
    t.forward(340)
    t.left(90)
    t.forward(480)
    t.left(90)
t.end_fill()

# ══════ 2단계 · 상단 회사명 ══════
t.penup()
t.goto(0, 165)
t.color("#f2d98d")
t.write("쭈야컴퍼니", align="center", font=("Arial", 24, "bold"))

# ══════ 3단계 · 가운데 도형 ══════
t.goto(0, -25)
t.pendown()
t.pensize(5)
t.pencolor("#ffd43b")
t.fillcolor("#ff6b6b")
t.begin_fill()
t.circle(65)
t.end_fill()

# ══════ 4단계 · 닉네임 ══════
t.penup()
t.goto(0, -95)
t.color("white")
t.write("달빛여우", align="center", font=("Arial", 22, "bold"))

# ══════ 5단계 · 학교-반번호이름 ══════
t.goto(0, -205)
t.color("#9aa4c7")
t.write("상원중-1-3-이주영", align="center", font=("Arial", 15, "normal"))
`,
        /* 카드 도구는 단계(섹션)별로 체크해요 */
        sectioned: true,
        steps: [
          { text: '1단계 · 카드 테두리 액자가 있나요?', cmd: 't.forward(340) · t.left(90)', section: 1, test: 'begin_fill[\\s\\S]*end_fill' },
          { text: '2단계 · 위쪽에 회사명을 넣었나요?', cmd: 't.write("쏘옥컴퍼니", align="center", font=("Arial", 24, "bold"))', section: 2, test: 'write\\s*\\(\\s*"[^"_\\s][^"]*"' },
          { text: '3단계 · 가운데 도형 색을 정했나요?', cmd: 't.pencolor("#ffd43b") · t.fillcolor("#ff6b6b")', section: 3, test: 'fillcolor\\s*\\(\\s*["\'](?!____)[^"\']+["\']' },
          { text: '4단계 · 닉네임을 넣었나요?', cmd: 't.write("달빛여우", ...)', section: 4, test: 'write\\s*\\(\\s*"[^"_\\s][^"]*"' },
          { text: '5단계 · 학교-반번호이름을 넣었나요?', cmd: 't.write("상원중-1-3-이름", ...)', section: 5, test: 'write\\s*\\(\\s*"[^"_\\s][^"]*"' }
        ]
      }
    ]
  }
];

/* 색상 팔레트 (이름 · HEX) */
window.PALETTE = [
  { n: 'tomato',    h: 'tomato' },
  { n: 'coral',     h: '#ff8787' },
  { n: 'gold',      h: '#ffd43b' },
  { n: 'orange',    h: '#ffa94d' },
  { n: 'limegreen', h: '#69db7c' },
  { n: 'seagreen',  h: '#2f9e44' },
  { n: 'skyblue',   h: '#4dabf7' },
  { n: 'steelblue', h: '#4682b4' },
  { n: 'violet',    h: '#da77f2' },
  { n: 'hotpink',   h: '#ff6ba6' },
  { n: 'white',     h: '#ffffff' },
  { n: 'ivory',     h: '#fff3bf' },
  { n: 'black',     h: '#111111' },
  { n: 'gray',      h: '#868e96' },
  { n: 'navy',      h: '#1b1b2f' },
  { n: 'goldenrod', h: '#d4af37' }
];

/* 명령어 사전 (도움말 모달) */
window.CHEATSHEET = [
  { g: '거북이 준비', rows: [
    ['import turtle', '터틀 도구 불러오기'],
    ['t = turtle.Turtle()', '내 거북이 만들기'],
    ['t.shape("turtle")', '거북이 모양으로 보이기'],
    ['t.speed(0)', '가장 빠르게 그리기'],
    ['t.hideturtle()', '거북이 숨기기']
  ]},
  { g: '움직이기', rows: [
    ['t.forward(100)', '앞으로 100만큼'],
    ['t.backward(100)', '뒤로 100만큼'],
    ['t.right(90)', '오른쪽으로 90도'],
    ['t.left(90)', '왼쪽으로 90도'],
    ['t.goto(x, y)', '그 자리로 이동 (0,0이 가운데)'],
    ['t.circle(50)', '반지름 50 원 그리기']
  ]},
  { g: '펜 · 색', rows: [
    ['t.pensize(4)', '펜 굵기 4'],
    ['t.color("red")', '펜+채우기 색'],
    ['t.pencolor("#ff6b6b")', '선 색만 바꾸기'],
    ['t.fillcolor("gold")', '채우기 색만 바꾸기'],
    ['t.penup() / t.pendown()', '펜 들기 / 내리기'],
    ['t.begin_fill() / t.end_fill()', '색칠 시작 / 끝']
  ]},
  { g: '글자 · 반복', rows: [
    ['t.write("안녕", align="center", font=("Arial", 20, "bold"))', '글자 쓰기'],
    ['for i in range(4):', '4번 반복하기'],
    ['    (들여쓰기 4칸)', '반복할 코드는 안쪽에'],
    ['print("결과")', '콘솔 창에 출력']
  ]}
];
