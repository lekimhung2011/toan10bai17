// =====================================================================
// GÓI NỘI DUNG SONG NGỮ – TOÁN 10 (KNTT) – BÀI 17: DẤU CỦA TAM THỨC BẬC HAI
// Chương VI: Hàm số, đồ thị và ứng dụng – SGK trang 19–24 (số trang in ở chân trang)
// Mọi chuỗi có dạng { vi, en }. Công thức LaTeX trong $...$ (nội tuyến) hoặc $$...$$ (khối).
// Dùng String.raw nên chỉ cần MỘT dấu gạch chéo ngược: \dfrac, \mathbb{R}, \Delta ...
// Dấu phẩy thập phân tiếng Việt viết 4{,}9 (để KaTeX không chèn khoảng trắng); tiếng Anh viết 4.9.
// Không dùng ký hiệu đô-la liền sau bằng dấu ngoặc nhọn mở trong chuỗi. Xuống dòng thật = tách bước / dòng.
// Phiên âm IPA trong GLOSSARY KHÔNG dùng ký tự tổ hợp (combining) để không lỗi font trên điện thoại.
// =====================================================================

export type Bi = { vi: string; en: string };
const r = String.raw;
const T = (vi: string, en: string): Bi => ({ vi, en });

export type Level = 'basic' | 'standard' | 'advanced'; // Cơ bản / Chuẩn / Nâng cao
export type Curve = { expr: string; from: number; to: number; openFrom?: boolean; openTo?: boolean };
export type Plot = { title: Bi; xRange: [number, number]; yRange: [number, number]; curves: Curve[] };

// ---------------------------------------------------------------------
// 0. THÔNG TIN BÀI HỌC
// ---------------------------------------------------------------------
export const LESSON_META = {
  id: 'toan10-bai17-dau-tam-thuc-bac-hai',
  title: T('Bài 17: Dấu của tam thức bậc hai', 'Lesson 17: The Sign of a Quadratic Trinomial'),
  chapter: T('Chương VI. Hàm số, đồ thị và ứng dụng', 'Chapter VI. Functions, Graphs and Applications'),
  book: T(
    'Toán 10 – Kết nối tri thức với cuộc sống · Trang 19–24',
    'Grade 10 Mathematics – Knowledge Connects with Life · Pages 19–24'
  ),
  pageRange: [19, 24] as [number, number],
  terms: [
    T('Tam thức bậc hai', 'Quadratic trinomial'),
    T('Dấu của tam thức bậc hai', 'Sign of a quadratic trinomial'),
    T('Bất phương trình bậc hai', 'Quadratic inequality'),
  ],
  skills: [
    T('Giải thích định lí về dấu của tam thức bậc hai từ việc quan sát đồ thị của hàm bậc hai.', 'Explain the theorem on the sign of a quadratic trinomial by observing the graph of a quadratic function.'),
    T('Giải bất phương trình bậc hai.', 'Solve quadratic inequalities.'),
    T('Vận dụng bất phương trình bậc hai vào giải quyết bài toán thực tiễn.', 'Apply quadratic inequalities to real-life problems.'),
  ],
  openingQuestion: T(
    r`Xét bài toán rào vườn ở Bài 16, nhưng ta trả lời câu hỏi: Hai cột góc hàng rào (H.6.8) cần phải cắm cách bờ tường bao nhiêu mét để mảnh đất được rào chắn có diện tích không nhỏ hơn $48\text{ m}^2$?`,
    r`Consider the fencing problem of Lesson 16, but now answer this question: How many meters from the wall must the two corner posts (Fig. 6.8) be placed so that the fenced plot has an area of at least $48\text{ m}^2$?`
  ),
};

// ---------------------------------------------------------------------
// 1. CHUỖI GIAO DIỆN (không cần AI dịch)
// ---------------------------------------------------------------------
export const UI_STRINGS: Record<string, Bi> = {
  appTitle: T('Trợ lý học Toán 10 – Dấu của tam thức bậc hai', 'Grade 10 Math Assistant – Sign of a Quadratic Trinomial'),
  tab1: T('Lý thuyết', 'Theory'),
  tab2: T('Phòng thí nghiệm', 'Sign Lab'),
  tab3: T('SGK tương tác', 'Interactive Textbook'),
  tab4: T('Luyện tập', 'Practice'),
  tab5: T('Gia sư AI', 'AI Tutor'),
  formulaSheet: T('Công thức cần nhớ', 'Key Formulas'),
  glossary: T('Bảng tra từ vựng', 'Glossary'),
  hint: T('Gợi ý từng bước', 'Step-by-step hint'),
  nextHint: T('Gợi ý tiếp', 'Next hint'),
  solution: T('Lời giải chi tiết', 'Full solution'),
  listenProblem: T('Nghe đề', 'Listen to problem'),
  listenSolution: T('Nghe lời giải', 'Listen to solution'),
  stop: T('Dừng', 'Stop'),
  readToCheck: T('Đọc để kiểm tra', 'Read to check'),
  listen: T('Nghe', 'Listen'),
  submit: T('Chấm điểm', 'Check answers'),
  retry: T('Làm lại', 'Try again'),
  correct: T('Chính xác!', 'Correct!'),
  wrong: T('Chưa đúng', 'Not quite'),
  true_: T('Đúng', 'True'),
  false_: T('Sai', 'False'),
  yourAnswer: T('Nhập đáp số', 'Type your answer'),
  pitfall: T('Mẹo tránh bẫy', 'Watch out'),
  simple: T('Hiểu nhanh', 'Quick idea'),
  page: T('Trang', 'Page'),
  level_basic: T('Cơ bản', 'Basic'),
  level_standard: T('Chuẩn', 'Standard'),
  level_advanced: T('Nâng cao', 'Advanced'),
  lv_nb: T('Nhận biết', 'Recall'),
  lv_th: T('Thông hiểu', 'Comprehension'),
  lv_vd: T('Vận dụng', 'Application'),
  part1: T('Phần I. Trắc nghiệm nhiều lựa chọn', 'Part I. Multiple choice'),
  part2: T('Phần II. Trắc nghiệm Đúng/Sai', 'Part II. True/False'),
  part3: T('Phần III. Trả lời ngắn', 'Part III. Short answer'),
  // Nhãn các dòng trong thẻ từ vựng (Glossary dạng danh sách, không kẻ bảng)
  g_term: T('Từ tiếng Anh', 'English term'),
  g_ipa: T('Phiên âm IPA', 'IPA'),
  g_read: T('Cách đọc (bồi)', 'Sounds like (Vietnamese)'),
  g_vi: T('Nghĩa tiếng Việt', 'Vietnamese meaning'),
  g_listen: T('Nghe', 'Listen'),
  g_check: T('Đọc để kiểm tra', 'Read to check'),
  g_example: T('Ví dụ', 'Example'),
  speechUnsupported: T(
    'Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge để dùng nút “Đọc để kiểm tra”.',
    'This browser does not support speech recognition. Please use Chrome or Edge for the “Read to check” button.'
  ),
};


// ---------------------------------------------------------------------
// 2. LÝ THUYẾT (Tab 1) – 4 mục, có canvas tương tác
//    canvas: 'sign' | 'ineq' | 'apply' | 'calc'  (xem prompt)
// ---------------------------------------------------------------------
export const THEORY_SECTIONS = [
  {
    id: 'muc-1',
    pages: '19–21',
    canvas: 'sign',
    title: T('1. Dấu của tam thức bậc hai', '1. The sign of a quadratic trinomial'),
    theory: [
      T(
        r`Tam thức bậc hai (đối với $x$) là biểu thức có dạng $ax^2 + bx + c$, trong đó $a, b, c$ là những số thực cho trước (với $a \ne 0$), được gọi là các hệ số của tam thức bậc hai. Người ta thường viết $f(x) = ax^2 + bx + c$.`,
        r`A quadratic trinomial (in $x$) is an expression of the form $ax^2 + bx + c$, where $a, b, c$ are given real numbers (with $a \ne 0$) called the coefficients. It is usually written $f(x) = ax^2 + bx + c$.`
      ),
      T(
        r`Chú ý: Nghiệm của phương trình bậc hai $ax^2 + bx + c = 0$ cũng được gọi là nghiệm của tam thức bậc hai $ax^2 + bx + c$. $\Delta = b^2 - 4ac$ và $\Delta' = b'^2 - ac$ (với $b = 2b'$) tương ứng được gọi là biệt thức và biệt thức thu gọn của tam thức bậc hai.`,
        r`Note: A solution of the quadratic equation $ax^2 + bx + c = 0$ is also called a root of the quadratic trinomial $ax^2 + bx + c$. $\Delta = b^2 - 4ac$ and $\Delta' = b'^2 - ac$ (with $b = 2b'$) are called the discriminant and the reduced discriminant of the trinomial.`
      ),
      T(
        r`Nhận xét (từ HĐ2, HĐ3): Nếu $f(x) = ax^2 + bx + c$ có hai nghiệm phân biệt $x_1, x_2$ ($x_1 < x_2$) thì $f(x)$ luôn cùng dấu với hệ số $a$ với mọi $x \in (-\infty; x_1) \cup (x_2; +\infty)$ (ở ngoài đoạn hai nghiệm) và trái dấu với $a$ với mọi $x \in (x_1; x_2)$ (ở trong khoảng hai nghiệm).`,
        r`Remark (from Activities 2 and 3): If $f(x) = ax^2 + bx + c$ has two distinct roots $x_1, x_2$ ($x_1 < x_2$), then $f(x)$ always has the same sign as $a$ for all $x \in (-\infty; x_1) \cup (x_2; +\infty)$ (outside the roots) and the opposite sign for all $x \in (x_1; x_2)$ (between the roots).`
      ),
      T(
        r`Định lí về dấu của tam thức bậc hai. Cho tam thức bậc hai $f(x) = ax^2 + bx + c$ ($a \ne 0$).
• Nếu $\Delta < 0$ thì $f(x)$ cùng dấu với hệ số $a$ với mọi $x \in \mathbb{R}$.
• Nếu $\Delta = 0$ thì $f(x)$ cùng dấu với hệ số $a$ với mọi $x \ne -\dfrac{b}{2a}$ và $f\left(-\dfrac{b}{2a}\right) = 0$.
• Nếu $\Delta > 0$ thì $f(x)$ có hai nghiệm phân biệt $x_1$ và $x_2$ ($x_1 < x_2$). Khi đó $f(x)$ cùng dấu với hệ số $a$ với mọi $x \in (-\infty; x_1) \cup (x_2; +\infty)$; $f(x)$ trái dấu với hệ số $a$ với mọi $x \in (x_1; x_2)$.`,
        r`Theorem on the sign of a quadratic trinomial. Let $f(x) = ax^2 + bx + c$ ($a \ne 0$).
• If $\Delta < 0$, then $f(x)$ has the same sign as $a$ for all $x \in \mathbb{R}$.
• If $\Delta = 0$, then $f(x)$ has the same sign as $a$ for all $x \ne -\dfrac{b}{2a}$ and $f\left(-\dfrac{b}{2a}\right) = 0$.
• If $\Delta > 0$, then $f(x)$ has two distinct roots $x_1$ and $x_2$ ($x_1 < x_2$). Then $f(x)$ has the same sign as $a$ for all $x \in (-\infty; x_1) \cup (x_2; +\infty)$; $f(x)$ has the opposite sign to $a$ for all $x \in (x_1; x_2)$.`
      ),
      T(
        r`Chú ý: Trong định lí về dấu của tam thức bậc hai có thể thay $\Delta$ bởi $\Delta'$. Khi $\Delta > 0$ ta nhớ: “Trong trái, ngoài cùng” (trong khoảng hai nghiệm thì trái dấu với $a$, ngoài khoảng hai nghiệm thì cùng dấu với $a$).`,
        r`Note: In the theorem, $\Delta$ can be replaced by $\Delta'$. When $\Delta > 0$ remember: “Inside opposite, outside same” (between the roots the sign is opposite to $a$, outside the roots it is the same as $a$).`
      ),
    ],
    simple: T(
      r`Hãy nhìn parabol $y = f(x)$ so với trục $Ox$: phần đồ thị nằm trên $Ox$ thì $f(x) > 0$, phần nằm dưới $Ox$ thì $f(x) < 0$. Bề lõm lên ($a > 0$) hay xuống ($a < 0$) và số giao điểm với $Ox$ (dấu của $\Delta$) cho biết tất cả.`,
      r`Look at the parabola $y = f(x)$ relative to the $x$-axis: where the graph is above $Ox$, $f(x) > 0$; where it is below, $f(x) < 0$. Whether it opens up ($a > 0$) or down ($a < 0$) and how many times it meets $Ox$ (the sign of $\Delta$) tell you everything.`
    ),
    pitfall: T(
      r`Phải khai triển về dạng $ax^2 + bx + c$ trước khi tính $\Delta$ (ví dụ $D = (1 - x)(2x + 1) = -2x^2 + x + 1$).
Với $\Delta = 0$: $f(x)$ vẫn cùng dấu $a$ với mọi $x \ne -\dfrac{b}{2a}$, nhưng tại $x = -\dfrac{b}{2a}$ thì $f(x) = 0$.
$\Delta' = b'^2 - ac$ chỉ dùng khi hệ số $b$ chẵn ($b = 2b'$); nhớ nghiệm khi đó là $\dfrac{-b' \pm \sqrt{\Delta'}}{a}$.
$\dfrac{1}{x^2} + \dfrac{2}{x} + 3$ và $-5x^4 + 3x^2 + 4$ KHÔNG phải tam thức bậc hai.`,
      r`Expand to the form $ax^2 + bx + c$ before computing $\Delta$ (for example $D = (1 - x)(2x + 1) = -2x^2 + x + 1$).
When $\Delta = 0$: $f(x)$ still has the same sign as $a$ for every $x \ne -\dfrac{b}{2a}$, but at $x = -\dfrac{b}{2a}$ we get $f(x) = 0$.
$\Delta' = b'^2 - ac$ is used only when $b$ is even ($b = 2b'$); then the roots are $\dfrac{-b' \pm \sqrt{\Delta'}}{a}$.
$\dfrac{1}{x^2} + \dfrac{2}{x} + 3$ and $-5x^4 + 3x^2 + 4$ are NOT quadratic trinomials.`
    ),
  },
  {
    id: 'muc-2',
    pages: '22–23',
    canvas: 'ineq',
    title: T('2. Bất phương trình bậc hai', '2. Quadratic inequalities'),
    theory: [
      T(
        r`Bất phương trình bậc hai ẩn $x$ là bất phương trình có dạng $ax^2 + bx + c > 0$ (hoặc $ax^2 + bx + c \ge 0$, $ax^2 + bx + c < 0$, $ax^2 + bx + c \le 0$), trong đó $a, b, c$ là những số thực đã cho và $a \ne 0$.`,
        r`A quadratic inequality in $x$ is an inequality of the form $ax^2 + bx + c > 0$ (or $ax^2 + bx + c \ge 0$, $ax^2 + bx + c < 0$, $ax^2 + bx + c \le 0$), where $a, b, c$ are given real numbers and $a \ne 0$.`
      ),
      T(
        r`Số thực $x_0$ gọi là một nghiệm của bất phương trình bậc hai $ax^2 + bx + c > 0$ nếu $ax_0^2 + bx_0 + c > 0$. Tập hợp gồm tất cả các nghiệm của bất phương trình gọi là tập nghiệm. Giải một bất phương trình bậc hai là tìm tập nghiệm của nó.`,
        r`A real number $x_0$ is called a solution of the quadratic inequality $ax^2 + bx + c > 0$ if $ax_0^2 + bx_0 + c > 0$. The set of all solutions is called the solution set. To solve a quadratic inequality is to find its solution set.`
      ),
      T(
        r`Nhận xét: Để giải bất phương trình bậc hai ta cần xét dấu tam thức $ax^2 + bx + c$, từ đó suy ra tập nghiệm.`,
        r`Remark: To solve a quadratic inequality we need to study the sign of the trinomial $ax^2 + bx + c$ and then deduce the solution set.`
      ),
      T(
        r`Quy trình giải (rút ra từ các ví dụ): (1) Đưa về dạng $f(x) \gtrless 0$ với $f(x) = ax^2 + bx + c$; (2) tính $\Delta$ (hoặc $\Delta'$) và tìm nghiệm nếu có; (3) xét dấu $f(x)$ theo định lí (có thể lập bảng xét dấu); (4) chọn các khoảng đúng chiều bất đẳng thức và viết tập nghiệm.`,
        r`Procedure (drawn from the examples): (1) Bring it to the form $f(x) \gtrless 0$ with $f(x) = ax^2 + bx + c$; (2) compute $\Delta$ (or $\Delta'$) and find the roots if any; (3) study the sign of $f(x)$ by the theorem (a sign table helps); (4) pick the intervals that match the inequality and write the solution set.`
      ),
    ],
    simple: T(
      r`Giải bất phương trình bậc hai thực chất là hỏi: “$x$ nào làm parabol nằm trên (hoặc dưới) trục $Ox$?”. Xét dấu xong là đọc ra tập nghiệm.`,
      r`Solving a quadratic inequality really asks: “for which $x$ does the parabola lie above (or below) the $x$-axis?”. Once you have the sign, you read off the solution set.`
    ),
    pitfall: T(
      r`Dấu “$=$” quyết định đầu mút: $\ge, \le$ lấy đầu mút (ngoặc vuông $[\ ]$), $>, <$ không lấy (ngoặc tròn).
Khi $\Delta = 0$ phải chú ý nghiệm kép: $-3x^2 + 2\sqrt{3}x - 1 \ge 0$ có nghiệm duy nhất $x = \dfrac{\sqrt{3}}{3}$.
Khi $\Delta < 0$ bất phương trình hoặc vô nghiệm hoặc nghiệm đúng với mọi $x \in \mathbb{R}$ tuỳ dấu của $a$.
Đừng quên bài toán thực tế có điều kiện của biến (ví dụ $0 < x < 10$).`,
      r`The “$=$” sign decides the endpoints: $\ge, \le$ include them (square brackets $[\ ]$), $>, <$ do not (round brackets).
When $\Delta = 0$ watch the double root: $-3x^2 + 2\sqrt{3}x - 1 \ge 0$ has the single solution $x = \dfrac{\sqrt{3}}{3}$.
When $\Delta < 0$ the inequality either has no solution or holds for every $x \in \mathbb{R}$, depending on the sign of $a$.
Do not forget the constraints on the variable in real-life problems (for example $0 < x < 10$).`
    ),
  },
  {
    id: 'muc-3',
    pages: '22–24',
    canvas: 'apply',
    title: T('3. Ứng dụng: rào vườn, quả bóng, tham số', '3. Applications: fencing, the ball, parameters'),
    theory: [
      T(
        r`Rào vườn (HĐ5, Ví dụ 3): diện tích $S(x) = -2x^2 + 20x \ge 48 \iff 2x^2 - 20x + 48 \le 0$. Tam thức $2x^2 - 20x + 48$ có hai nghiệm $4$ và $6$ và $a = 2 > 0$ nên tập nghiệm là $[4; 6]$: cột góc cách bờ tường từ $4\text{ m}$ đến $6\text{ m}$ thì diện tích không nhỏ hơn $48\text{ m}^2$.`,
        r`Fencing (Activity 5, Example 3): the area $S(x) = -2x^2 + 20x \ge 48 \iff 2x^2 - 20x + 48 \le 0$. The trinomial $2x^2 - 20x + 48$ has roots $4$ and $6$ and $a = 2 > 0$, so the solution set is $[4; 6]$: if the corner posts are from $4\text{ m}$ to $6\text{ m}$ from the wall, the area is at least $48\text{ m}^2$.`
      ),
      T(
        r`Quả bóng ném thẳng đứng (Vận dụng): $h(t) = -4{,}9t^2 + 20t + 1$. Quả bóng cao trên $5\text{ m}$ khi $h(t) > 5 \iff 4{,}9t^2 - 20t + 4 < 0$, tức là khi $t$ nằm giữa hai nghiệm của tam thức.`,
        r`Ball thrown vertically (Application): $h(t) = -4.9t^2 + 20t + 1$. The ball is higher than $5\text{ m}$ when $h(t) > 5 \iff 4.9t^2 - 20t + 4 < 0$, that is when $t$ lies between the two roots of the trinomial.`
      ),
      T(
        r`Tam thức luôn dương (hoặc luôn âm): $ax^2 + bx + c > 0$ với mọi $x \in \mathbb{R}$ khi và chỉ khi $a > 0$ và $\Delta < 0$ (Bài 6.17). Bài toán có tham số $m$ dẫn đến một bất phương trình bậc hai theo $m$.`,
        r`A trinomial that is always positive (or always negative): $ax^2 + bx + c > 0$ for all $x \in \mathbb{R}$ if and only if $a > 0$ and $\Delta < 0$ (Exercise 6.17). A problem with a parameter $m$ leads to a quadratic inequality in $m$.`
      ),
    ],
    simple: T(
      r`Nhiều bài toán đời sống hỏi “khi nào ít nhất / nhiều nhất / lớn hơn mức nào đó”. Viết thành bất phương trình bậc hai, xét dấu, rồi đọc khoảng thích hợp.`,
      r`Many real problems ask “when is it at least / at most / above a certain level”. Write a quadratic inequality, study its sign, then read off the suitable interval.`
    ),
    pitfall: T(
      r`Kiểm tra lại điều kiện thực tế sau khi giải (thời gian $t \ge 0$, độ dài dương, ...).
Nhớ đổi dấu cẩn thận khi chuyển vế hoặc nhân hai vế với số âm (đổi chiều bất đẳng thức).`,
      r`Re-check the real-life conditions after solving (time $t \ge 0$, lengths positive, ...).
Be careful with signs when moving terms or multiplying by a negative number (the inequality reverses).`
    ),
  },
  {
    id: 'muc-4',
    pages: '23',
    canvas: 'calc',
    title: T('4. Tìm hiểu thêm: giải bất phương trình bằng máy tính cầm tay', '4. Learn more: solving inequalities with a calculator'),
    theory: [
      T(
        r`Ta có thể dùng máy tính cầm tay để giải bất phương trình bậc hai. Sau khi mở máy, ta bấm liên tiếp các phím: $\text{Mode}$, $\downarrow$, $1$, $1$. Sau đó chọn một trong bốn dạng bất phương trình bậc hai rồi nhập các hệ số $a, b, c$, từ đó nhận được nghiệm.`,
        r`We can use a handheld calculator to solve quadratic inequalities. After turning it on, press in turn: $\text{Mode}$, $\downarrow$, $1$, $1$. Then choose one of the four forms of quadratic inequality, enter the coefficients $a, b, c$, and read the solution.`
      ),
      T(
        r`Ví dụ giải $2x^2 - 3x - 6 \le 0$: bấm $\text{Mode}$, $\downarrow$, $1$, $1$, $4$, $2$, $=$, $-3$, $=$, $-6$, $=$, $=$. Màn hình hiển thị $\dfrac{3 - \sqrt{57}}{4} \le x \le \dfrac{3 + \sqrt{57}}{4}$. Tập nghiệm của bất phương trình là $\left[\dfrac{3 - \sqrt{57}}{4}; \dfrac{3 + \sqrt{57}}{4}\right]$.`,
        r`Example: to solve $2x^2 - 3x - 6 \le 0$ press $\text{Mode}$, $\downarrow$, $1$, $1$, $4$, $2$, $=$, $-3$, $=$, $-6$, $=$, $=$. The screen shows $\dfrac{3 - \sqrt{57}}{4} \le x \le \dfrac{3 + \sqrt{57}}{4}$. The solution set is $\left[\dfrac{3 - \sqrt{57}}{4}; \dfrac{3 + \sqrt{57}}{4}\right]$.`
      ),
    ],
    simple: T(
      r`Máy tính chỉ là công cụ kiểm tra: vẫn phải hiểu cách xét dấu bằng tay để trình bày bài làm.`,
      r`The calculator is only a checking tool: you still need to know the hand method to write a solution.`
    ),
    pitfall: T(
      r`Thứ tự phím có thể khác nhau giữa các dòng máy; trong bài thi cần trình bày lời giải đầy đủ chứ không chỉ ghi kết quả máy tính.`,
      r`The key sequence may differ between calculator models; in tests you must present a full solution, not just the calculator result.`
    ),
  },
];

// ---------------------------------------------------------------------
// 3. BẢNG CÔNG THỨC CẦN NHỚ
// ---------------------------------------------------------------------
export const FORMULA_SHEET = [
  {
    group: T('Tam thức bậc hai', 'Quadratic trinomial'),
    rows: [
      {
        name: T('Dạng tổng quát', 'General form'),
        tex: T(r`f(x) = ax^2 + bx + c \quad (a \ne 0)`, r`f(x) = ax^2 + bx + c \quad (a \ne 0)`),
        note: T(r`$a, b, c$ là các hệ số.`, r`$a, b, c$ are the coefficients.`),
      },
      {
        name: T('Biệt thức', 'Discriminant'),
        tex: T(r`\Delta = b^2 - 4ac`, r`\Delta = b^2 - 4ac`),
        note: T(r`Nghiệm (nếu $\Delta \ge 0$): $x = \dfrac{-b \pm \sqrt{\Delta}}{2a}$.`, r`Roots (if $\Delta \ge 0$): $x = \dfrac{-b \pm \sqrt{\Delta}}{2a}$.`),
      },
      {
        name: T('Biệt thức thu gọn', 'Reduced discriminant'),
        tex: T(r`\Delta' = b'^2 - ac \quad (b = 2b')`, r`\Delta' = b'^2 - ac \quad (b = 2b')`),
        note: T(r`Nghiệm (nếu $\Delta' \ge 0$): $x = \dfrac{-b' \pm \sqrt{\Delta'}}{a}$.`, r`Roots (if $\Delta' \ge 0$): $x = \dfrac{-b' \pm \sqrt{\Delta'}}{a}$.`),
      },
    ],
  },
  {
    group: T('Định lí về dấu của tam thức bậc hai', 'Sign theorem'),
    rows: [
      {
        name: T(r`$\Delta < 0$`, r`$\Delta < 0$`),
        tex: T(r`f(x) \text{ cùng dấu } a,\ \forall x \in \mathbb{R}`, r`f(x) \text{ has the sign of } a,\ \forall x \in \mathbb{R}`),
        note: T(r`Parabol không cắt $Ox$.`, r`The parabola does not meet $Ox$.`),
      },
      {
        name: T(r`$\Delta = 0$`, r`$\Delta = 0$`),
        tex: T(r`f(x) \text{ cùng dấu } a,\ \forall x \ne -\dfrac{b}{2a};\quad f\left(-\dfrac{b}{2a}\right) = 0`, r`f(x) \text{ has the sign of } a,\ \forall x \ne -\dfrac{b}{2a};\quad f\left(-\dfrac{b}{2a}\right) = 0`),
        note: T(r`Parabol tiếp xúc $Ox$ tại đỉnh.`, r`The parabola touches $Ox$ at the vertex.`),
      },
      {
        name: T(r`$\Delta > 0$`, r`$\Delta > 0$`),
        tex: T(
          r`\begin{cases} f(x) \text{ cùng dấu } a & x \in (-\infty; x_1) \cup (x_2; +\infty) \\ f(x) \text{ trái dấu } a & x \in (x_1; x_2) \end{cases}`,
          r`\begin{cases} f(x) \text{ same sign as } a & x \in (-\infty; x_1) \cup (x_2; +\infty) \\ f(x) \text{ opposite to } a & x \in (x_1; x_2) \end{cases}`
        ),
        note: T(r`Mẹo: “Trong trái, ngoài cùng”.`, r`Tip: “Inside opposite, outside same”.`),
      },
    ],
  },
  {
    group: T('Tập nghiệm bất phương trình khi $a > 0$ (tổng hợp)', 'Solution sets when $a > 0$ (summary)'),
    rows: [
      {
        name: T(r`$\Delta < 0$`, r`$\Delta < 0$`),
        tex: T(r`f > 0,\ f \ge 0:\ \mathbb{R};\quad f < 0,\ f \le 0:\ \varnothing`, r`f > 0,\ f \ge 0:\ \mathbb{R};\quad f < 0,\ f \le 0:\ \varnothing`),
        note: T(r`Vô nghiệm hoặc nghiệm đúng với mọi $x$.`, r`No solution or true for every $x$.`),
      },
      {
        name: T(r`$\Delta = 0$ (nghiệm kép $x_0$)`, r`$\Delta = 0$ (double root $x_0$)`),
        tex: T(r`f > 0:\ \mathbb{R} \setminus \{x_0\};\ f \ge 0:\ \mathbb{R};\ f < 0:\ \varnothing;\ f \le 0:\ \{x_0\}`, r`f > 0:\ \mathbb{R} \setminus \{x_0\};\ f \ge 0:\ \mathbb{R};\ f < 0:\ \varnothing;\ f \le 0:\ \{x_0\}`),
        note: T(r`$x_0 = -\dfrac{b}{2a}$.`, r`$x_0 = -\dfrac{b}{2a}$.`),
      },
      {
        name: T(r`$\Delta > 0$ ($x_1 < x_2$)`, r`$\Delta > 0$ ($x_1 < x_2$)`),
        tex: T(
          r`\begin{cases} f > 0: & (-\infty; x_1) \cup (x_2; +\infty) \\ f \ge 0: & (-\infty; x_1] \cup [x_2; +\infty) \\ f < 0: & (x_1; x_2) \\ f \le 0: & [x_1; x_2] \end{cases}`,
          r`\begin{cases} f > 0: & (-\infty; x_1) \cup (x_2; +\infty) \\ f \ge 0: & (-\infty; x_1] \cup [x_2; +\infty) \\ f < 0: & (x_1; x_2) \\ f \le 0: & [x_1; x_2] \end{cases}`
        ),
        note: T(r`Khi $a < 0$: nhân hai vế với $-1$ (đổi chiều) rồi áp dụng bảng này.`, r`When $a < 0$: multiply both sides by $-1$ (reversing the inequality), then use this table.`),
      },
    ],
  },
  {
    group: T('Các bước giải bất phương trình bậc hai', 'Steps to solve a quadratic inequality'),
    rows: [
      {
        name: T('Quy trình', 'Procedure'),
        tex: T(
          r`\text{Đưa về } f(x) \gtrless 0 \to \Delta \to \text{nghiệm} \to \text{xét dấu} \to \text{tập nghiệm}`,
          r`\text{Form } f(x) \gtrless 0 \to \Delta \to \text{roots} \to \text{sign} \to \text{solution set}`
        ),
        note: T(r`Kiểm tra điều kiện thực tế của biến nếu là bài toán ứng dụng.`, r`Check the real-life conditions on the variable for applied problems.`),
      },
      {
        name: T('Tam thức luôn dương với mọi $x$', 'Trinomial positive for every $x$'),
        tex: T(r`ax^2 + bx + c > 0,\ \forall x \in \mathbb{R} \iff \begin{cases} a > 0 \\ \Delta < 0 \end{cases}`, r`ax^2 + bx + c > 0,\ \forall x \in \mathbb{R} \iff \begin{cases} a > 0 \\ \Delta < 0 \end{cases}`),
        note: T(r`Dùng cho bài có tham số (Bài 6.17). Luôn âm: $a < 0$ và $\Delta < 0$.`, r`Used for parameter problems (Exercise 6.17). Always negative: $a < 0$ and $\Delta < 0$.`),
      },
    ],
  },
  {
    group: T('Mô hình thực tế', 'Real-life models'),
    rows: [
      {
        name: T('Rào vườn (Bài 16 – 17)', 'Fencing (Lessons 16–17)'),
        tex: T(r`S(x) = -2x^2 + 20x \ge 48 \iff 2x^2 - 20x + 48 \le 0`, r`S(x) = -2x^2 + 20x \ge 48 \iff 2x^2 - 20x + 48 \le 0`),
        note: T(r`Tập nghiệm $[4; 6]$.`, r`Solution set $[4; 6]$.`),
      },
      {
        name: T('Ném vật thẳng đứng', 'Vertical throw'),
        tex: T(r`h(t) = -4{,}9t^2 + 20t + 1`, r`h(t) = -4.9t^2 + 20t + 1`),
        note: T(r`$h(t) > 5$ khi $t$ giữa hai nghiệm của $4{,}9t^2 - 20t + 4$.`, r`$h(t) > 5$ when $t$ is between the roots of $4.9t^2 - 20t + 4$.`),
      },
    ],
  },
];

// ---------------------------------------------------------------------
// 4. BẢNG TRA TỪ VỰNG (chỉ hiện ở chế độ English) – HIỂN THỊ DẠNG DANH SÁCH THẺ XẾP DỌC, KHÔNG KẺ BẢNG
//    IPA không dùng ký tự tổ hợp · viRead: cách đọc "bồi" · cat: nhóm lọc
// ---------------------------------------------------------------------
export type GlossaryEntry = {
  term: string; ipa: string; viRead: string; vi: string;
  cat: 'core' | 'sign' | 'ineq' | 'compare' | 'model';
  example: string; exampleVi: string;
};
export const GLOSSARY: GlossaryEntry[] = [
  { term: 'quadratic trinomial', ipa: '/kwɑˈdrætɪk traɪˈnoʊmiəl/', viRead: 'quá-đrát-tích trai-nô-mi-ồ', vi: 'tam thức bậc hai', cat: 'core', example: 'f of x is a quadratic trinomial.', exampleVi: 'f(x) là một tam thức bậc hai.' },
  { term: 'coefficient', ipa: '/ˌkoʊəˈfɪʃənt/', viRead: 'cô-ờ-phi-sần-t', vi: 'hệ số', cat: 'core', example: 'The coefficient a is not zero.', exampleVi: 'Hệ số a khác 0.' },
  { term: 'expression', ipa: '/ɪkˈsprɛʃən/', viRead: 'ích-xprê-sần', vi: 'biểu thức', cat: 'core', example: 'Simplify the expression.', exampleVi: 'Rút gọn biểu thức.' },
  { term: 'discriminant', ipa: '/dɪˈskrɪmənənt/', viRead: 'đi-xcrim-mi-nần-t', vi: 'biệt thức delta', cat: 'core', example: 'Compute the discriminant first.', exampleVi: 'Hãy tính biệt thức trước.' },
  { term: 'reduced discriminant', ipa: '/rɪˈdust dɪˈskrɪmənənt/', viRead: 'ri-đúc-xt đi-xcrim-mi-nần-t', vi: 'biệt thức thu gọn', cat: 'core', example: 'Use the reduced discriminant when b is even.', exampleVi: 'Dùng biệt thức thu gọn khi b chẵn.' },
  { term: 'root', ipa: '/rut/', viRead: 'rút', vi: 'nghiệm', cat: 'core', example: 'The trinomial has two roots.', exampleVi: 'Tam thức có hai nghiệm.' },
  { term: 'double root', ipa: '/ˈdʌbəl rut/', viRead: 'đa-bồ rút', vi: 'nghiệm kép', cat: 'core', example: 'The double root is x equals three.', exampleVi: 'Nghiệm kép là x = 3.' },
  { term: 'two distinct roots', ipa: '/tu dɪˈstɪŋkt ruts/', viRead: 'tu đi-xtinh-k-t rút-s', vi: 'hai nghiệm phân biệt', cat: 'core', example: 'If delta is positive there are two distinct roots.', exampleVi: 'Nếu delta dương thì có hai nghiệm phân biệt.' },
  { term: 'real number', ipa: '/ˈriəl ˈnʌmbər/', viRead: 'ri-ồ nam-bơ', vi: 'số thực', cat: 'core', example: 'x is a real number.', exampleVi: 'x là một số thực.' },
  { term: 'sign', ipa: '/saɪn/', viRead: 'sai-n', vi: 'dấu', cat: 'sign', example: 'Study the sign of the trinomial.', exampleVi: 'Xét dấu của tam thức.' },
  { term: 'positive', ipa: '/ˈpɑzətɪv/', viRead: 'pa-zi-tiv', vi: 'dương', cat: 'sign', example: 'The value is positive.', exampleVi: 'Giá trị dương.' },
  { term: 'negative', ipa: '/ˈnɛɡətɪv/', viRead: 'nê-gờ-tiv', vi: 'âm', cat: 'sign', example: 'The value is negative.', exampleVi: 'Giá trị âm.' },
  { term: 'zero', ipa: '/ˈzɪroʊ/', viRead: 'zi-rô', vi: 'bằng không', cat: 'sign', example: 'The function equals zero at the root.', exampleVi: 'Hàm số bằng 0 tại nghiệm.' },
  { term: 'same sign', ipa: '/seɪm saɪn/', viRead: 'sêm sai-n', vi: 'cùng dấu', cat: 'sign', example: 'f of x has the same sign as a.', exampleVi: 'f(x) cùng dấu với a.' },
  { term: 'opposite sign', ipa: '/ˈɑpəzət saɪn/', viRead: 'a-pờ-zit sai-n', vi: 'trái dấu', cat: 'sign', example: 'Between the roots the sign is opposite to a.', exampleVi: 'Giữa hai nghiệm thì trái dấu với a.' },
  { term: 'sign table', ipa: '/saɪn ˈteɪbəl/', viRead: 'sai-n tê-bồ', vi: 'bảng xét dấu', cat: 'sign', example: 'Make a sign table.', exampleVi: 'Lập bảng xét dấu.' },
  { term: 'above the x-axis', ipa: '/əˈbʌv ði ˈɛks ˈæksɪs/', viRead: 'ờ-bấv thi ếch-x ác-xi-x', vi: 'phía trên trục hoành', cat: 'sign', example: 'The graph lies above the x-axis.', exampleVi: 'Đồ thị nằm phía trên trục hoành.' },
  { term: 'below the x-axis', ipa: '/bɪˈloʊ ði ˈɛks ˈæksɪs/', viRead: 'bi-lô thi ếch-x ác-xi-x', vi: 'phía dưới trục hoành', cat: 'sign', example: 'The graph lies below the x-axis.', exampleVi: 'Đồ thị nằm phía dưới trục hoành.' },
  { term: 'touch', ipa: '/tʌtʃ/', viRead: 'tất-ch', vi: 'tiếp xúc', cat: 'sign', example: 'The parabola touches the x-axis.', exampleVi: 'Parabol tiếp xúc trục hoành.' },
  { term: 'outside the roots', ipa: '/ˌaʊtˈsaɪd ðə ruts/', viRead: 'aut-xai-đ thờ rút-s', vi: 'ngoài khoảng hai nghiệm', cat: 'sign', example: 'Outside the roots the sign is the same as a.', exampleVi: 'Ngoài hai nghiệm thì cùng dấu với a.' },
  { term: 'between the roots', ipa: '/bɪˈtwin ðə ruts/', viRead: 'bi-t-uin thờ rút-s', vi: 'giữa hai nghiệm', cat: 'sign', example: 'Between the roots the trinomial is negative.', exampleVi: 'Giữa hai nghiệm tam thức âm.' },
  { term: 'inequality', ipa: '/ˌɪnɪˈkwɑləti/', viRead: 'in-i-qua-lờ-ti', vi: 'bất phương trình / bất đẳng thức', cat: 'ineq', example: 'Solve the quadratic inequality.', exampleVi: 'Giải bất phương trình bậc hai.' },
  { term: 'quadratic inequality', ipa: '/kwɑˈdrætɪk ˌɪnɪˈkwɑləti/', viRead: 'quá-đrát-tích in-i-qua-lờ-ti', vi: 'bất phương trình bậc hai', cat: 'ineq', example: 'This is a quadratic inequality.', exampleVi: 'Đây là một bất phương trình bậc hai.' },
  { term: 'solution set', ipa: '/səˈluʃən sɛt/', viRead: 'sờ-lu-sần xét', vi: 'tập nghiệm', cat: 'ineq', example: 'Find the solution set.', exampleVi: 'Tìm tập nghiệm.' },
  { term: 'no solution', ipa: '/noʊ səˈluʃən/', viRead: 'nô sờ-lu-sần', vi: 'vô nghiệm', cat: 'ineq', example: 'The inequality has no solution.', exampleVi: 'Bất phương trình vô nghiệm.' },
  { term: 'for all x', ipa: '/fɔr ɔl ɛks/', viRead: 'pho ô ếch-x', vi: 'với mọi x', cat: 'ineq', example: 'It holds for all x in the real numbers.', exampleVi: 'Nó đúng với mọi x thuộc tập số thực.' },
  { term: 'union', ipa: '/ˈjunjən/', viRead: 'diu-niần', vi: 'hợp (của hai tập)', cat: 'ineq', example: 'The answer is the union of two intervals.', exampleVi: 'Đáp số là hợp của hai khoảng.' },
  { term: 'interval', ipa: '/ˈɪntərvəl/', viRead: 'in-tơ-vồ', vi: 'khoảng', cat: 'ineq', example: 'Write the answer as an interval.', exampleVi: 'Viết đáp số dưới dạng khoảng.' },
  { term: 'endpoint', ipa: '/ˈɛndpɔɪnt/', viRead: 'en-đ-poỉnt', vi: 'đầu mút', cat: 'ineq', example: 'Include the endpoint when the sign is at least.', exampleVi: 'Lấy đầu mút khi dấu là lớn hơn hoặc bằng.' },
  { term: 'greater than', ipa: '/ˈɡreɪtər ðæn/', viRead: 'gờ-rây-tơ thăn', vi: 'lớn hơn', cat: 'compare', example: 'x is greater than two.', exampleVi: 'x lớn hơn 2.' },
  { term: 'less than', ipa: '/lɛs ðæn/', viRead: 'lét thăn', vi: 'nhỏ hơn', cat: 'compare', example: 'x is less than five.', exampleVi: 'x nhỏ hơn 5.' },
  { term: 'greater than or equal to', ipa: '/ˈɡreɪtər ðæn ɔr ˈikwəl tu/', viRead: 'gờ-rây-tơ thăn o i-quồ tu', vi: 'lớn hơn hoặc bằng', cat: 'compare', example: 'The area is greater than or equal to forty-eight.', exampleVi: 'Diện tích lớn hơn hoặc bằng 48.' },
  { term: 'less than or equal to', ipa: '/lɛs ðæn ɔr ˈikwəl tu/', viRead: 'lét thăn o i-quồ tu', vi: 'nhỏ hơn hoặc bằng', cat: 'compare', example: 'The value is less than or equal to zero.', exampleVi: 'Giá trị nhỏ hơn hoặc bằng 0.' },
  { term: 'at least', ipa: '/æt list/', viRead: 'át lít-xt', vi: 'ít nhất / không nhỏ hơn', cat: 'compare', example: 'The area is at least forty-eight square meters.', exampleVi: 'Diện tích ít nhất là 48 mét vuông.' },
  { term: 'at most', ipa: '/æt moʊst/', viRead: 'át mô-xt', vi: 'nhiều nhất / không lớn hơn', cat: 'compare', example: 'The height is at most one hundred meters.', exampleVi: 'Độ cao không quá 100 mét.' },
  { term: 'not exceed', ipa: '/nɑt ɪkˈsid/', viRead: 'nát ích-xít', vi: 'không vượt quá', cat: 'compare', example: 'The area does not exceed half the sum.', exampleVi: 'Diện tích không vượt quá một nửa tổng.' },
  { term: 'parameter', ipa: '/pəˈræmətər/', viRead: 'pờ-ram-mi-tơ', vi: 'tham số', cat: 'model', example: 'Find the values of the parameter m.', exampleVi: 'Tìm các giá trị của tham số m.' },
  { term: 'calculator', ipa: '/ˈkælkjəleɪtər/', viRead: 'khen-kiu-lây-tơ', vi: 'máy tính cầm tay', cat: 'model', example: 'Check the result with a calculator.', exampleVi: 'Kiểm tra kết quả bằng máy tính.' },
  { term: 'circle', ipa: '/ˈsɜrkəl/', viRead: 'xơ-cồ', vi: 'đường tròn / hình tròn', cat: 'model', example: 'Draw a circle with diameter four.', exampleVi: 'Vẽ đường tròn đường kính 4.' },
  { term: 'diameter', ipa: '/daɪˈæmətər/', viRead: 'đai-am-mi-tơ', vi: 'đường kính', cat: 'model', example: 'A B is a diameter.', exampleVi: 'AB là một đường kính.' },
  { term: 'height', ipa: '/haɪt/', viRead: 'hai-t', vi: 'độ cao', cat: 'model', example: 'The height of the ball is above five meters.', exampleVi: 'Độ cao của quả bóng trên 5 mét.' },
  { term: 'thrown downward', ipa: '/θroʊn ˈdaʊnwərd/', viRead: 'th-rôn đao-n-uợt', vi: 'ném xuống dưới', cat: 'model', example: 'An object is thrown downward from three hundred twenty meters.', exampleVi: 'Một vật được ném xuống từ độ cao 320 m.' },
];

export const FORMULA_READING = [
  { tex: r`f(x) = ax^2 + bx + c`, say: 'f of x equals a x squared plus b x plus c', vi: 'f(x) bằng a x bình phương cộng b x cộng c' },
  { tex: r`\Delta = b^2 - 4ac`, say: 'delta equals b squared minus four a c', vi: 'đen-ta bằng b bình phương trừ 4ac' },
  { tex: r`\Delta' = b'^2 - ac`, say: 'delta prime equals b prime squared minus a c', vi: 'đen-ta phẩy bằng b phẩy bình phương trừ ac' },
  { tex: r`x_1 < x_2`, say: 'x sub one is less than x sub two', vi: 'x1 nhỏ hơn x2' },
  { tex: r`f(x) > 0,\ \forall x \in \mathbb{R}`, say: 'f of x is greater than zero, for all x in the set of real numbers', vi: 'f(x) > 0 với mọi x thuộc ℝ' },
  { tex: r`(-\infty; x_1) \cup (x_2; +\infty)`, say: 'the union of the open interval from minus infinity to x sub one, and the open interval from x sub two to plus infinity', vi: 'hợp của (−∞; x1) và (x2; +∞)' },
  { tex: r`2x^2 - 20x + 48 \le 0`, say: 'two x squared minus twenty x plus forty-eight is less than or equal to zero', vi: '2x² − 20x + 48 ≤ 0' },
  { tex: r`S = (1 - \sqrt{2}; 1 + \sqrt{2})`, say: 'S equals the open interval from one minus the square root of two to one plus the square root of two', vi: 'S = (1 − √2; 1 + √2)' },
  { tex: r`[4; 6]`, say: 'the closed interval from four to six', vi: 'đoạn từ 4 đến 6' },
];

// ---------------------------------------------------------------------
// 5. SGK TƯƠNG TÁC (Tab 3) – theo đúng thứ tự trang 19 → 24
//    pageEnd: bài kéo sang trang kế (hiển thị "Trang 19–20")
//    hint: mỗi DÒNG là một bước gợi ý · solution: mỗi dòng là một bước/ý
//    teacherNote: ghi chú cho giáo viên – KHÔNG hiển thị cho học sinh
// ---------------------------------------------------------------------
export type SgkItem = {
  id: string; page: number; pageEnd?: number; sectionId: string;
  kind: 'khoi-dong' | 'hd' | 'vd' | 'lt' | 'vdung' | 'bt';
  name: Bi; level: Level; problem: Bi; hint: Bi; solution: Bi;
  plots?: Plot[]; teacherNote?: string;
};

export const SGK_ITEMS: SgkItem[] = [
  // ---------------- TRANG 19 ----------------
  {
    id: 'mo-dau', page: 19, sectionId: 'muc-1', kind: 'khoi-dong', level: 'basic',
    name: T('Mở đầu (rào vườn: diện tích không nhỏ hơn 48)', 'Opening (fencing: area at least 48)'),
    problem: LESSON_META.openingQuestion,
    hint: T(
      r`Nhớ lại từ Bài 16: diện tích mảnh đất là $S(x) = -2x^2 + 20x$ với $0 < x < 10$.
“Không nhỏ hơn $48$” nghĩa là $S(x) \ge 48$.
Đây là một bất phương trình bậc hai: sẽ giải ở Ví dụ 3.`,
      r`Recall from Lesson 16: the area is $S(x) = -2x^2 + 20x$ with $0 < x < 10$.
“At least $48$” means $S(x) \ge 48$.
This is a quadratic inequality: it will be solved in Example 3.`
    ),
    solution: T(
      r`Cần $S(x) \ge 48 \iff -2x^2 + 20x \ge 48 \iff 2x^2 - 20x + 48 \le 0$ (bất phương trình (1)).
Tam thức $2x^2 - 20x + 48$ có hai nghiệm $4$ và $6$, $a = 2 > 0$ nên tập nghiệm là $[4; 6]$.
Vậy hai cột góc cách bờ tường từ $4\text{ m}$ đến $6\text{ m}$ thì mảnh đất có diện tích không nhỏ hơn $48\text{ m}^2$.`,
      r`We need $S(x) \ge 48 \iff -2x^2 + 20x \ge 48 \iff 2x^2 - 20x + 48 \le 0$ (inequality (1)).
The trinomial $2x^2 - 20x + 48$ has roots $4$ and $6$ and $a = 2 > 0$, so the solution set is $[4; 6]$.
So the two corner posts should be between $4\text{ m}$ and $6\text{ m}$ from the wall for the plot to have an area of at least $48\text{ m}^2$.`
    ),
  },
  {
    id: 'hd1', page: 19, sectionId: 'muc-1', kind: 'hd', level: 'basic',
    name: T('HĐ1', 'Activity 1'),
    problem: T(
      r`Hãy chỉ ra một vài đặc điểm chung của các biểu thức dưới đây:
$A = 0{,}5x^2$;  $B = 1 - x^2$;  $C = x^2 + x + 1$;  $D = (1 - x)(2x + 1)$.`,
      r`State a few common features of the expressions below:
$A = 0.5x^2$;  $B = 1 - x^2$;  $C = x^2 + x + 1$;  $D = (1 - x)(2x + 1)$.`
    ),
    hint: T(
      r`Khai triển $D$ để dễ so sánh.
Nhìn bậc cao nhất của $x$ và dạng $ax^2 + bx + c$ của từng biểu thức.`,
      r`Expand $D$ to compare easily.
Look at the highest power of $x$ and the form $ax^2 + bx + c$ of each expression.`
    ),
    solution: T(
      r`$D = (1 - x)(2x + 1) = 2x + 1 - 2x^2 - x = -2x^2 + x + 1$.
Đặc điểm chung: cả bốn đều là đa thức một biến $x$ bậc hai, có dạng $ax^2 + bx + c$ với $a \ne 0$:
$A$: $a = 0{,}5$, $b = 0$, $c = 0$; $B$: $a = -1$, $b = 0$, $c = 1$; $C$: $a = 1$, $b = 1$, $c = 1$; $D$: $a = -2$, $b = 1$, $c = 1$.
Những biểu thức như vậy gọi là tam thức bậc hai.`,
      r`$D = (1 - x)(2x + 1) = 2x + 1 - 2x^2 - x = -2x^2 + x + 1$.
Common feature: all four are polynomials in one variable $x$ of degree two, of the form $ax^2 + bx + c$ with $a \ne 0$:
$A$: $a = 0.5$, $b = 0$, $c = 0$; $B$: $a = -1$, $b = 0$, $c = 1$; $C$: $a = 1$, $b = 1$, $c = 1$; $D$: $a = -2$, $b = 1$, $c = 1$.
Such expressions are called quadratic trinomials.`
    ),
  },
  {
    id: 'lt1', page: 19, sectionId: 'muc-1', kind: 'lt', level: 'basic',
    name: T('Luyện tập 1', 'Practice 1'),
    problem: T(
      r`Hãy cho biết biểu thức nào sau đây là tam thức bậc hai.
$A = 3x + 2\sqrt{x} + 1$;  $B = -5x^4 + 3x^2 + 4$;  $C = -\dfrac{2}{3}x^2 + 7x - 4$;  $D = \left(\dfrac{1}{x}\right)^2 + 2\dfrac{1}{x} + 3$.`,
      r`State which of the following expressions are quadratic trinomials.
$A = 3x + 2\sqrt{x} + 1$;  $B = -5x^4 + 3x^2 + 4$;  $C = -\dfrac{2}{3}x^2 + 7x - 4$;  $D = \left(\dfrac{1}{x}\right)^2 + 2\dfrac{1}{x} + 3$.`
    ),
    hint: T(
      r`Tam thức bậc hai phải có dạng $ax^2 + bx + c$ với $a \ne 0$, $x$ chỉ xuất hiện ở lũy thừa nguyên dương $2$ và $1$.
Loại các biểu thức có căn của $x$, có $x^4$, hoặc có $x$ ở mẫu.`,
      r`A quadratic trinomial must have the form $ax^2 + bx + c$ with $a \ne 0$, with $x$ only to the powers $2$ and $1$.
Rule out expressions with $\sqrt{x}$, with $x^4$, or with $x$ in a denominator.`
    ),
    solution: T(
      r`$A$ có $\sqrt{x}$ ⇒ không phải.
$B$ có $x^4$ (bậc $4$) ⇒ không phải.
$C = -\dfrac{2}{3}x^2 + 7x - 4$ có $a = -\dfrac{2}{3} \ne 0$ ⇒ là tam thức bậc hai.
$D = \dfrac{1}{x^2} + \dfrac{2}{x} + 3$ có $x$ ở mẫu ⇒ không phải.
Vậy chỉ có $C$ là tam thức bậc hai.`,
      r`$A$ has $\sqrt{x}$ ⇒ no.
$B$ has $x^4$ (degree $4$) ⇒ no.
$C = -\dfrac{2}{3}x^2 + 7x - 4$ has $a = -\dfrac{2}{3} \ne 0$ ⇒ a quadratic trinomial.
$D = \dfrac{1}{x^2} + \dfrac{2}{x} + 3$ has $x$ in denominators ⇒ no.
So only $C$ is a quadratic trinomial.`
    ),
  },
  {
    id: 'hd2', page: 19, pageEnd: 20, sectionId: 'muc-1', kind: 'hd', level: 'standard',
    name: T('HĐ2', 'Activity 2'),
    problem: T(
      r`Cho hàm số bậc hai $y = f(x) = x^2 - 4x + 3$.
a) Xác định hệ số $a$. Tính $f(0)$, $f(1)$, $f(2)$, $f(3)$, $f(4)$ và nhận xét về dấu của chúng so với dấu của hệ số $a$.
b) Cho đồ thị hàm số $y = f(x)$ (H.6.17). Xét trên từng khoảng $(-\infty; 1)$, $(1; 3)$, $(3; +\infty)$, đồ thị nằm phía trên hay nằm phía dưới trục $Ox$?
c) Nhận xét về dấu của $f(x)$ và dấu của hệ số $a$ trên từng khoảng đó.`,
      r`Given the quadratic function $y = f(x) = x^2 - 4x + 3$.
a) Find the coefficient $a$. Compute $f(0)$, $f(1)$, $f(2)$, $f(3)$, $f(4)$ and comment on their signs compared with the sign of $a$.
b) The graph of $y = f(x)$ is given (Fig. 6.17). On each interval $(-\infty; 1)$, $(1; 3)$, $(3; +\infty)$, is the graph above or below the $Ox$ axis?
c) Comment on the sign of $f(x)$ and the sign of $a$ on each interval.`
    ),
    hint: T(
      r`a) $a$ là hệ số của $x^2$. Thay $x = 0, 1, 2, 3, 4$ vào $f(x)$.
b) Đồ thị cắt $Ox$ tại $x = 1$ và $x = 3$ (đó là nghiệm của $f$). Nhìn phần đồ thị nằm trên hay dưới $Ox$.
c) So dấu của $f(x)$ (dương khi đồ thị trên $Ox$, âm khi dưới) với dấu của $a$.`,
      r`a) $a$ is the coefficient of $x^2$. Substitute $x = 0, 1, 2, 3, 4$ into $f(x)$.
b) The graph meets $Ox$ at $x = 1$ and $x = 3$ (the roots of $f$). See whether the graph is above or below $Ox$.
c) Compare the sign of $f(x)$ (positive when the graph is above $Ox$, negative when below) with the sign of $a$.`
    ),
    solution: T(
      r`a) $a = 1 > 0$. $f(0) = 3$; $f(1) = 0$; $f(2) = -1$; $f(3) = 0$; $f(4) = 3$.
Nhận xét: $f(0) = 3 > 0$ và $f(4) = 3 > 0$ cùng dấu với $a$; $f(2) = -1 < 0$ trái dấu với $a$; $f(1) = f(3) = 0$.
b) Trên $(-\infty; 1)$: đồ thị nằm phía trên $Ox$. Trên $(1; 3)$: nằm phía dưới $Ox$. Trên $(3; +\infty)$: nằm phía trên $Ox$.
c) $f(x) > 0$ (cùng dấu với $a$) trên $(-\infty; 1)$ và $(3; +\infty)$; $f(x) < 0$ (trái dấu với $a$) trên $(1; 3)$.`,
      r`a) $a = 1 > 0$. $f(0) = 3$; $f(1) = 0$; $f(2) = -1$; $f(3) = 0$; $f(4) = 3$.
Comment: $f(0) = 3 > 0$ and $f(4) = 3 > 0$ have the same sign as $a$; $f(2) = -1 < 0$ has the opposite sign; $f(1) = f(3) = 0$.
b) On $(-\infty; 1)$: the graph is above $Ox$. On $(1; 3)$: below $Ox$. On $(3; +\infty)$: above $Ox$.
c) $f(x) > 0$ (same sign as $a$) on $(-\infty; 1)$ and $(3; +\infty)$; $f(x) < 0$ (opposite to $a$) on $(1; 3)$.`
    ),
    plots: [{
      title: T('Hình 6.17: $y = x^2 - 4x + 3$', 'Figure 6.17: $y = x^2 - 4x + 3$'),
      xRange: [-1, 5], yRange: [-2, 6],
      curves: [{ expr: 'x^2-4*x+3', from: -1, to: 5 }],
    }],
  },

  // ---------------- TRANG 20 ----------------
  {
    id: 'hd3', page: 20, sectionId: 'muc-1', kind: 'hd', level: 'standard',
    name: T('HĐ3', 'Activity 3'),
    problem: T(
      r`Cho đồ thị hàm số $y = g(x) = -2x^2 + x + 3$ như Hình 6.18 (đồ thị cắt trục hoành tại $x = -1$ và $x = \dfrac{3}{2}$).
a) Xét trên từng khoảng $(-\infty; -1)$, $\left(-1; \dfrac{3}{2}\right)$, $\left(\dfrac{3}{2}; +\infty\right)$, đồ thị nằm phía trên trục $Ox$ hay nằm phía dưới trục $Ox$?
b) Nhận xét về dấu của $g(x)$ và dấu của hệ số $a$ trên từng khoảng đó.`,
      r`Given the graph of $y = g(x) = -2x^2 + x + 3$ as in Figure 6.18 (it meets the x-axis at $x = -1$ and $x = \dfrac{3}{2}$).
a) On each interval $(-\infty; -1)$, $\left(-1; \dfrac{3}{2}\right)$, $\left(\dfrac{3}{2}; +\infty\right)$, is the graph above or below the $Ox$ axis?
b) Comment on the sign of $g(x)$ and the sign of the coefficient $a$ on each interval.`
    ),
    hint: T(
      r`Hệ số $a = -2 < 0$: parabol quay bề lõm xuống, nên phần giữa hai nghiệm nằm trên $Ox$.
Kiểm tra bằng số: tính $g(0)$, $g(-2)$, $g(2)$.`,
      r`The coefficient $a = -2 < 0$: the parabola opens downward, so the part between the roots lies above $Ox$.
Check with numbers: compute $g(0)$, $g(-2)$, $g(2)$.`
    ),
    solution: T(
      r`a) Trên $(-\infty; -1)$: đồ thị nằm phía dưới $Ox$. Trên $\left(-1; \dfrac{3}{2}\right)$: nằm phía trên $Ox$. Trên $\left(\dfrac{3}{2}; +\infty\right)$: nằm phía dưới $Ox$.
(Kiểm tra: $g(-2) = -7 < 0$, $g(0) = 3 > 0$, $g(2) = -3 < 0$.)
b) Hệ số $a = -2 < 0$. Trên $(-\infty; -1)$ và $\left(\dfrac{3}{2}; +\infty\right)$ thì $g(x) < 0$ (cùng dấu với $a$); trên $\left(-1; \dfrac{3}{2}\right)$ thì $g(x) > 0$ (trái dấu với $a$).
Nhận xét chung (HĐ2, HĐ3): nếu tam thức có hai nghiệm phân biệt $x_1 < x_2$ thì $f(x)$ cùng dấu với $a$ khi $x \in (-\infty; x_1) \cup (x_2; +\infty)$ và trái dấu với $a$ khi $x \in (x_1; x_2)$.`,
      r`a) On $(-\infty; -1)$: the graph is below $Ox$. On $\left(-1; \dfrac{3}{2}\right)$: above $Ox$. On $\left(\dfrac{3}{2}; +\infty\right)$: below $Ox$.
(Check: $g(-2) = -7 < 0$, $g(0) = 3 > 0$, $g(2) = -3 < 0$.)
b) The coefficient is $a = -2 < 0$. On $(-\infty; -1)$ and $\left(\dfrac{3}{2}; +\infty\right)$ we have $g(x) < 0$ (same sign as $a$); on $\left(-1; \dfrac{3}{2}\right)$ we have $g(x) > 0$ (opposite to $a$).
General remark (Activities 2 and 3): if a trinomial has two distinct roots $x_1 < x_2$, then $f(x)$ has the same sign as $a$ for $x \in (-\infty; x_1) \cup (x_2; +\infty)$ and the opposite sign for $x \in (x_1; x_2)$.`
    ),
    plots: [{
      title: T('Hình 6.18: $y = -2x^2 + x + 3$', 'Figure 6.18: $y = -2x^2 + x + 3$'),
      xRange: [-3, 3], yRange: [-9, 5],
      curves: [{ expr: '-2*x^2+x+3', from: -3, to: 3 }],
    }],
  },
  {
    id: 'hd4', page: 20, pageEnd: 21, sectionId: 'muc-1', kind: 'hd', level: 'standard',
    name: T('HĐ4', 'Activity 4'),
    problem: T(
      r`Nêu nội dung thay vào ô có dấu “?” trong bảng sau cho thích hợp (vị trí của đồ thị $y = ax^2 + bx + c$ so với trục $Ox$).
Trường hợp $a > 0$:
| $\Delta$ | $\Delta < 0$ | $\Delta = 0$ | $\Delta > 0$ |
| Vị trí của đồ thị so với trục $Ox$ | Đồ thị nằm hoàn toàn phía trên trục $Ox$ | Đồ thị nằm phía trên trục $Ox$ và tiếp xúc với trục $Ox$ tại điểm có hoành độ $x = -\dfrac{b}{2a}$ | Đồ thị nằm phía trên $Ox$ khi $x < x_1$ hoặc $x > x_2$; nằm phía dưới $Ox$ khi $x_1 < x < x_2$ |
Trường hợp $a < 0$:
| $\Delta$ | $\Delta < 0$ | $\Delta = 0$ | $\Delta > 0$ |
| Vị trí của đồ thị so với trục $Ox$ | ? | ? | ? |`,
      r`Fill in the cells marked “?” in the table (position of the graph $y = ax^2 + bx + c$ relative to the $Ox$ axis).
Case $a > 0$:
| $\Delta$ | $\Delta < 0$ | $\Delta = 0$ | $\Delta > 0$ |
| Position of the graph relative to $Ox$ | The graph lies entirely above $Ox$ | The graph lies above $Ox$ and touches $Ox$ at the point with $x = -\dfrac{b}{2a}$ | The graph is above $Ox$ when $x < x_1$ or $x > x_2$; below $Ox$ when $x_1 < x < x_2$ |
Case $a < 0$:
| $\Delta$ | $\Delta < 0$ | $\Delta = 0$ | $\Delta > 0$ |
| Position of the graph relative to $Ox$ | ? | ? | ? |`
    ),
    hint: T(
      r`Khi $a < 0$ parabol quay bề lõm xuống: đỉnh là điểm cao nhất, nên mọi thứ “lật ngược” so với $a > 0$.
$\Delta < 0$: không cắt $Ox$ ⇒ nằm hẳn một phía; $\Delta = 0$: chạm $Ox$ tại đỉnh; $\Delta > 0$: cắt $Ox$ tại hai điểm $x_1 < x_2$.`,
      r`When $a < 0$ the parabola opens downward: the vertex is the highest point, so everything is “flipped” compared with $a > 0$.
$\Delta < 0$: no intersection with $Ox$ ⇒ entirely on one side; $\Delta = 0$: touches $Ox$ at the vertex; $\Delta > 0$: meets $Ox$ at two points $x_1 < x_2$.`
    ),
    solution: T(
      r`Trường hợp $a < 0$:
| $\Delta$ | $\Delta < 0$ | $\Delta = 0$ | $\Delta > 0$ |
| Vị trí của đồ thị so với trục $Ox$ | Đồ thị nằm hoàn toàn phía dưới trục $Ox$ | Đồ thị nằm phía dưới trục $Ox$ và tiếp xúc với trục $Ox$ tại điểm có hoành độ $x = -\dfrac{b}{2a}$ | Đồ thị nằm phía dưới $Ox$ khi $x < x_1$ hoặc $x > x_2$; nằm phía trên $Ox$ khi $x_1 < x < x_2$ |
Từ đó ta có định lí về dấu của tam thức bậc hai:
• $\Delta < 0$ ⇒ $f(x)$ cùng dấu với $a$ với mọi $x \in \mathbb{R}$;
• $\Delta = 0$ ⇒ $f(x)$ cùng dấu với $a$ với mọi $x \ne -\dfrac{b}{2a}$ và $f\left(-\dfrac{b}{2a}\right) = 0$;
• $\Delta > 0$ ⇒ $f(x)$ cùng dấu với $a$ khi $x \in (-\infty; x_1) \cup (x_2; +\infty)$, trái dấu với $a$ khi $x \in (x_1; x_2)$ (“Trong trái, ngoài cùng”).`,
      r`Case $a < 0$:
| $\Delta$ | $\Delta < 0$ | $\Delta = 0$ | $\Delta > 0$ |
| Position of the graph relative to $Ox$ | The graph lies entirely below $Ox$ | The graph lies below $Ox$ and touches $Ox$ at the point with $x = -\dfrac{b}{2a}$ | The graph is below $Ox$ when $x < x_1$ or $x > x_2$; above $Ox$ when $x_1 < x < x_2$ |
Hence the theorem on the sign of a quadratic trinomial:
• $\Delta < 0$ ⇒ $f(x)$ has the same sign as $a$ for all $x \in \mathbb{R}$;
• $\Delta = 0$ ⇒ $f(x)$ has the same sign as $a$ for all $x \ne -\dfrac{b}{2a}$ and $f\left(-\dfrac{b}{2a}\right) = 0$;
• $\Delta > 0$ ⇒ $f(x)$ has the same sign as $a$ when $x \in (-\infty; x_1) \cup (x_2; +\infty)$ and the opposite sign when $x \in (x_1; x_2)$ (“Inside opposite, outside same”).`
    ),
  },

  // ---------------- TRANG 21 ----------------
  {
    id: 'vd1', page: 21, sectionId: 'muc-1', kind: 'vd', level: 'standard',
    name: T('Ví dụ 1', 'Example 1'),
    problem: T(
      r`Xét dấu các tam thức bậc hai sau:
a) $x^2 + x + 1$;  b) $-\dfrac{3}{2}x^2 + 9x - \dfrac{27}{2}$;  c) $2x^2 + 6x - 8$.`,
      r`Study the sign of each quadratic trinomial:
a) $x^2 + x + 1$;  b) $-\dfrac{3}{2}x^2 + 9x - \dfrac{27}{2}$;  c) $2x^2 + 6x - 8$.`
    ),
    hint: T(
      r`Với mỗi tam thức: (1) xác định $a$; (2) tính $\Delta$ (hoặc $\Delta'$); (3) áp dụng định lí về dấu.
Câu c) có $b = 6$ chẵn, dùng $\Delta' = b'^2 - ac$ với $b' = 3$.`,
      r`For each trinomial: (1) find $a$; (2) compute $\Delta$ (or $\Delta'$); (3) apply the sign theorem.
In c) $b = 6$ is even, so use $\Delta' = b'^2 - ac$ with $b' = 3$.`
    ),
    solution: T(
      r`a) $f(x) = x^2 + x + 1$ có $\Delta = -3 < 0$ và $a = 1 > 0$ nên $f(x) > 0$ với mọi $x \in \mathbb{R}$.
b) $f(x) = -\dfrac{3}{2}x^2 + 9x - \dfrac{27}{2}$ có $\Delta = 0$ và $a = -\dfrac{3}{2} < 0$ nên $f(x)$ có nghiệm kép $x = 3$ và $f(x) < 0$ với mọi $x \ne 3$.
c) $f(x) = 2x^2 + 6x - 8$ có $\Delta' = 25 > 0$, $a = 2 > 0$ và có hai nghiệm phân biệt $x_1 = -4$; $x_2 = 1$. Bảng xét dấu $f(x)$:
| $x$ | $(-\infty; -4)$ | $-4$ | $(-4; 1)$ | $1$ | $(1; +\infty)$ |
| $f(x)$ | $+$ | $0$ | $-$ | $0$ | $+$ |
Suy ra $f(x) > 0$ với mọi $x \in (-\infty; -4) \cup (1; +\infty)$ và $f(x) < 0$ với mọi $x \in (-4; 1)$.`,
      r`a) $f(x) = x^2 + x + 1$ has $\Delta = -3 < 0$ and $a = 1 > 0$, so $f(x) > 0$ for all $x \in \mathbb{R}$.
b) $f(x) = -\dfrac{3}{2}x^2 + 9x - \dfrac{27}{2}$ has $\Delta = 0$ and $a = -\dfrac{3}{2} < 0$, so $f(x)$ has the double root $x = 3$ and $f(x) < 0$ for all $x \ne 3$.
c) $f(x) = 2x^2 + 6x - 8$ has $\Delta' = 25 > 0$, $a = 2 > 0$ and two distinct roots $x_1 = -4$; $x_2 = 1$. Sign table of $f(x)$:
| $x$ | $(-\infty; -4)$ | $-4$ | $(-4; 1)$ | $1$ | $(1; +\infty)$ |
| $f(x)$ | $+$ | $0$ | $-$ | $0$ | $+$ |
Hence $f(x) > 0$ for all $x \in (-\infty; -4) \cup (1; +\infty)$ and $f(x) < 0$ for all $x \in (-4; 1)$.`
    ),
    plots: [{
      title: T('Đồ thị $y = 2x^2 + 6x - 8$', 'Graph of $y = 2x^2 + 6x - 8$'),
      xRange: [-6, 3], yRange: [-12, 12],
      curves: [{ expr: '2*x^2+6*x-8', from: -6, to: 3 }],
    }],
  },

  // ---------------- TRANG 22 ----------------
  {
    id: 'lt2', page: 22, sectionId: 'muc-1', kind: 'lt', level: 'standard',
    name: T('Luyện tập 2', 'Practice 2'),
    problem: T(
      r`Xét dấu các tam thức bậc hai sau:
a) $-3x^2 + x - \sqrt{2}$;  b) $x^2 + 8x + 16$;  c) $-2x^2 + 7x - 3$.`,
      r`Study the sign of each quadratic trinomial:
a) $-3x^2 + x - \sqrt{2}$;  b) $x^2 + 8x + 16$;  c) $-2x^2 + 7x - 3$.`
    ),
    hint: T(
      r`Tính $\Delta$ rồi so sánh với $0$.
a) $\Delta = 1 - 12\sqrt{2}$: ước lượng $12\sqrt{2} \approx 17$.
b) $x^2 + 8x + 16 = (x + 4)^2$.
c) Tìm hai nghiệm rồi dùng “Trong trái, ngoài cùng”.`,
      r`Compute $\Delta$ and compare with $0$.
a) $\Delta = 1 - 12\sqrt{2}$: estimate $12\sqrt{2} \approx 17$.
b) $x^2 + 8x + 16 = (x + 4)^2$.
c) Find the two roots and use “Inside opposite, outside same”.`
    ),
    solution: T(
      r`a) $\Delta = 1 - 4 \cdot (-3) \cdot (-\sqrt{2}) = 1 - 12\sqrt{2} < 0$ và $a = -3 < 0$ nên $-3x^2 + x - \sqrt{2} < 0$ với mọi $x \in \mathbb{R}$.
b) $\Delta = 64 - 64 = 0$ và $a = 1 > 0$: có nghiệm kép $x = -4$; $x^2 + 8x + 16 > 0$ với mọi $x \ne -4$ và bằng $0$ tại $x = -4$.
c) $\Delta = 49 - 24 = 25 > 0$, $a = -2 < 0$, hai nghiệm $x_1 = \dfrac{1}{2}$ và $x_2 = 3$. Vậy $-2x^2 + 7x - 3 > 0$ với mọi $x \in \left(\dfrac{1}{2}; 3\right)$ và $-2x^2 + 7x - 3 < 0$ với mọi $x \in \left(-\infty; \dfrac{1}{2}\right) \cup (3; +\infty)$.`,
      r`a) $\Delta = 1 - 4 \cdot (-3) \cdot (-\sqrt{2}) = 1 - 12\sqrt{2} < 0$ and $a = -3 < 0$, so $-3x^2 + x - \sqrt{2} < 0$ for all $x \in \mathbb{R}$.
b) $\Delta = 64 - 64 = 0$ and $a = 1 > 0$: double root $x = -4$; $x^2 + 8x + 16 > 0$ for all $x \ne -4$ and equals $0$ at $x = -4$.
c) $\Delta = 49 - 24 = 25 > 0$, $a = -2 < 0$, roots $x_1 = \dfrac{1}{2}$ and $x_2 = 3$. So $-2x^2 + 7x - 3 > 0$ for all $x \in \left(\dfrac{1}{2}; 3\right)$ and $-2x^2 + 7x - 3 < 0$ for all $x \in \left(-\infty; \dfrac{1}{2}\right) \cup (3; +\infty)$.`
    ),
  },
  {
    id: 'hd5', page: 22, sectionId: 'muc-2', kind: 'hd', level: 'basic',
    name: T('HĐ5', 'Activity 5'),
    problem: T(
      r`Trở lại tình huống mở đầu. Với yêu cầu mảnh đất được rào chắn có diện tích không nhỏ hơn $48\text{ m}^2$, hãy viết bất đẳng thức thể hiện sự so sánh biểu thức tính diện tích $S(x) = -2x^2 + 20x$ với $48$.`,
      r`Back to the opening situation. With the requirement that the fenced plot has an area of at least $48\text{ m}^2$, write the inequality comparing the area expression $S(x) = -2x^2 + 20x$ with $48$.`
    ),
    hint: T(
      r`“Không nhỏ hơn $48$” nghĩa là “lớn hơn hoặc bằng $48$”.
Chuyển mọi hạng tử sang một vế để vế còn lại là $0$ (nhớ đổi chiều khi nhân với $-1$).`,
      r`“Not less than $48$” means “greater than or equal to $48$”.
Move all terms to one side so that the other side is $0$ (remember to reverse the sign when multiplying by $-1$).`
    ),
    solution: T(
      r`Diện tích không nhỏ hơn $48$: $-2x^2 + 20x \ge 48$.
Chuyển vế: $-2x^2 + 20x - 48 \ge 0$. Nhân hai vế với $-1$ (đổi chiều): $2x^2 - 20x + 48 \le 0$ (1).
Đây là một bất phương trình bậc hai. Tổng quát: bất phương trình bậc hai ẩn $x$ có dạng $ax^2 + bx + c > 0$ (hoặc $\ge 0$, $< 0$, $\le 0$) với $a \ne 0$; giải nó là tìm tập nghiệm.`,
      r`Area not less than $48$: $-2x^2 + 20x \ge 48$.
Move terms: $-2x^2 + 20x - 48 \ge 0$. Multiply both sides by $-1$ (reversing the sign): $2x^2 - 20x + 48 \le 0$ (1).
This is a quadratic inequality. In general, a quadratic inequality in $x$ has the form $ax^2 + bx + c > 0$ (or $\ge 0$, $< 0$, $\le 0$) with $a \ne 0$; to solve it is to find its solution set.`
    ),
  },
  {
    id: 'vd2', page: 22, pageEnd: 23, sectionId: 'muc-2', kind: 'vd', level: 'standard',
    name: T('Ví dụ 2', 'Example 2'),
    problem: T(
      r`Giải các bất phương trình sau:
a) $3x^2 + x + 5 \le 0$;  b) $-3x^2 + 2\sqrt{3}x - 1 \ge 0$;  c) $-x^2 + 2x + 1 > 0$.`,
      r`Solve the following inequalities:
a) $3x^2 + x + 5 \le 0$;  b) $-3x^2 + 2\sqrt{3}x - 1 \ge 0$;  c) $-x^2 + 2x + 1 > 0$.`
    ),
    hint: T(
      r`Xét dấu vế trái bằng định lí, rồi chọn khoảng thoả chiều bất đẳng thức.
a) $\Delta < 0$ và $a > 0$ ⇒ vế trái luôn dương.
b) Dùng $\Delta'$ với $b' = \sqrt{3}$.
c) $\Delta' > 0$: tìm hai nghiệm, $a < 0$ nên $f(x) > 0$ ở giữa hai nghiệm.`,
      r`Study the sign of the left side by the theorem, then pick the intervals matching the inequality.
a) $\Delta < 0$ and $a > 0$ ⇒ the left side is always positive.
b) Use $\Delta'$ with $b' = \sqrt{3}$.
c) $\Delta' > 0$: find the two roots; $a < 0$ so $f(x) > 0$ between the roots.`
    ),
    solution: T(
      r`a) Tam thức $f(x) = 3x^2 + x + 5$ có $\Delta = -59 < 0$, hệ số $a = 3 > 0$ nên $f(x)$ luôn dương (cùng dấu với $a$) với mọi $x$, tức là $3x^2 + x + 5 > 0$ với mọi $x \in \mathbb{R}$. Suy ra bất phương trình vô nghiệm.
b) Tam thức $f(x) = -3x^2 + 2\sqrt{3}x - 1$ có $\Delta' = 0$, hệ số $a = -3 < 0$ nên $f(x)$ có nghiệm kép $x = \dfrac{\sqrt{3}}{3}$ và $f(x)$ luôn âm (cùng dấu với $a$) với mọi $x \ne \dfrac{\sqrt{3}}{3}$. Suy ra bất phương trình có nghiệm duy nhất $x = \dfrac{\sqrt{3}}{3}$.
c) Tam thức $f(x) = -x^2 + 2x + 1$ có $\Delta' = 2 > 0$ nên $f(x)$ có hai nghiệm $x_1 = 1 - \sqrt{2}$ và $x_2 = 1 + \sqrt{2}$. Mặt khác $a = -1 < 0$, do đó ta có bảng xét dấu sau:
| $x$ | $(-\infty; 1 - \sqrt{2})$ | $1 - \sqrt{2}$ | $(1 - \sqrt{2}; 1 + \sqrt{2})$ | $1 + \sqrt{2}$ | $(1 + \sqrt{2}; +\infty)$ |
| $f(x)$ | $-$ | $0$ | $+$ | $0$ | $-$ |
Tập nghiệm của bất phương trình là $S = (1 - \sqrt{2}; 1 + \sqrt{2})$.`,
      r`a) The trinomial $f(x) = 3x^2 + x + 5$ has $\Delta = -59 < 0$ and $a = 3 > 0$, so $f(x)$ is always positive (same sign as $a$) for every $x$, that is $3x^2 + x + 5 > 0$ for all $x \in \mathbb{R}$. Hence the inequality has no solution.
b) The trinomial $f(x) = -3x^2 + 2\sqrt{3}x - 1$ has $\Delta' = 0$ and $a = -3 < 0$, so $f(x)$ has the double root $x = \dfrac{\sqrt{3}}{3}$ and $f(x)$ is always negative (same sign as $a$) for all $x \ne \dfrac{\sqrt{3}}{3}$. Hence the inequality has the unique solution $x = \dfrac{\sqrt{3}}{3}$.
c) The trinomial $f(x) = -x^2 + 2x + 1$ has $\Delta' = 2 > 0$, so $f(x)$ has two roots $x_1 = 1 - \sqrt{2}$ and $x_2 = 1 + \sqrt{2}$. Also $a = -1 < 0$, so we get the sign table:
| $x$ | $(-\infty; 1 - \sqrt{2})$ | $1 - \sqrt{2}$ | $(1 - \sqrt{2}; 1 + \sqrt{2})$ | $1 + \sqrt{2}$ | $(1 + \sqrt{2}; +\infty)$ |
| $f(x)$ | $-$ | $0$ | $+$ | $0$ | $-$ |
The solution set of the inequality is $S = (1 - \sqrt{2}; 1 + \sqrt{2})$.`
    ),
    plots: [{
      title: T('Đồ thị câu c: $y = -x^2 + 2x + 1$', 'Graph of part c: $y = -x^2 + 2x + 1$'),
      xRange: [-2, 4], yRange: [-6, 3],
      curves: [{ expr: '-x^2+2*x+1', from: -2, to: 4 }],
    }],
  },

  // ---------------- TRANG 23 ----------------
  {
    id: 'vd3', page: 23, sectionId: 'muc-3', kind: 'vd', level: 'standard',
    name: T('Ví dụ 3', 'Example 3'),
    problem: T(
      r`Giải bất phương trình (1), từ đó suy ra lời giải cho bài toán rào vườn ở tình huống mở đầu. (Bất phương trình (1): $2x^2 - 20x + 48 \le 0$.)`,
      r`Solve inequality (1), and deduce the solution of the fencing problem in the opening situation. (Inequality (1): $2x^2 - 20x + 48 \le 0$.)`
    ),
    hint: T(
      r`Tìm nghiệm của $2x^2 - 20x + 48$ (chia cho $2$ để giải $x^2 - 10x + 24 = 0$).
$a = 2 > 0$ và cần $f(x) \le 0$: chọn khoảng giữa hai nghiệm (kể cả đầu mút).`,
      r`Find the roots of $2x^2 - 20x + 48$ (divide by $2$ to solve $x^2 - 10x + 24 = 0$).
$a = 2 > 0$ and we need $f(x) \le 0$: take the interval between the roots (endpoints included).`
    ),
    solution: T(
      r`Tam thức bậc hai $f(x) = 2x^2 - 20x + 48$ có hai nghiệm $x_1 = 4$; $x_2 = 6$ và hệ số $a = 2 > 0$. Từ đó suy ra tập nghiệm của bất phương trình (1) là đoạn $[4; 6]$.
Như vậy khoảng cách từ điểm cắm cột đến bờ tường phải lớn hơn hoặc bằng $4\text{ m}$ và nhỏ hơn hoặc bằng $6\text{ m}$ thì mảnh đất rào chắn của bác Việt sẽ có diện tích không nhỏ hơn $48\text{ m}^2$.
(Kiểm tra: $S(4) = -32 + 80 = 48$; $S(6) = -72 + 120 = 48$; $S(5) = 50$.)`,
      r`The quadratic trinomial $f(x) = 2x^2 - 20x + 48$ has two roots $x_1 = 4$; $x_2 = 6$ and coefficient $a = 2 > 0$. Hence the solution set of inequality (1) is the segment $[4; 6]$.
So the distance from a post to the wall must be at least $4\text{ m}$ and at most $6\text{ m}$ for Mr. Viet’s fenced plot to have an area of at least $48\text{ m}^2$.
(Check: $S(4) = -32 + 80 = 48$; $S(6) = -72 + 120 = 48$; $S(5) = 50$.)`
    ),
    plots: [{
      title: T('$S(x) = -2x^2 + 20x$ và đường $y = 48$', '$S(x) = -2x^2 + 20x$ and the line $y = 48$'),
      xRange: [-1, 11], yRange: [-5, 55],
      curves: [{ expr: '-2*x^2+20*x', from: 0, to: 10, openFrom: true, openTo: true }, { expr: '48', from: 0, to: 10 }],
    }],
  },
  {
    id: 'lt3', page: 23, sectionId: 'muc-2', kind: 'lt', level: 'standard',
    name: T('Luyện tập 3', 'Practice 3'),
    problem: T(
      r`Giải các bất phương trình bậc hai sau:
a) $-5x^2 + x - 1 \le 0$;  b) $x^2 - 8x + 16 \le 0$;  c) $x^2 - x - 6 > 0$.`,
      r`Solve the following quadratic inequalities:
a) $-5x^2 + x - 1 \le 0$;  b) $x^2 - 8x + 16 \le 0$;  c) $x^2 - x - 6 > 0$.`
    ),
    hint: T(
      r`a) $\Delta = 1 - 20 < 0$ và $a < 0$: dấu của vế trái?
b) $x^2 - 8x + 16 = (x - 4)^2$.
c) Phân tích $x^2 - x - 6 = (x - 3)(x + 2)$ hoặc dùng $\Delta$; $a > 0$ và cần $f(x) > 0$: ngoài hai nghiệm.`,
      r`a) $\Delta = 1 - 20 < 0$ and $a < 0$: what is the sign of the left side?
b) $x^2 - 8x + 16 = (x - 4)^2$.
c) Factor $x^2 - x - 6 = (x - 3)(x + 2)$ or use $\Delta$; $a > 0$ and we need $f(x) > 0$: outside the roots.`
    ),
    solution: T(
      r`a) $f(x) = -5x^2 + x - 1$ có $\Delta = 1 - 20 = -19 < 0$ và $a = -5 < 0$ nên $f(x) < 0$ với mọi $x$. Tập nghiệm là $\mathbb{R}$.
b) $f(x) = x^2 - 8x + 16 = (x - 4)^2$ có $\Delta = 0$, $a = 1 > 0$: $f(x) \ge 0$, và $f(x) \le 0$ chỉ khi $x = 4$. Tập nghiệm là $\{4\}$.
c) $f(x) = x^2 - x - 6$ có hai nghiệm $x_1 = -2$; $x_2 = 3$ và $a = 1 > 0$ nên $f(x) > 0$ khi $x \in (-\infty; -2) \cup (3; +\infty)$. Tập nghiệm là $(-\infty; -2) \cup (3; +\infty)$.`,
      r`a) $f(x) = -5x^2 + x - 1$ has $\Delta = 1 - 20 = -19 < 0$ and $a = -5 < 0$, so $f(x) < 0$ for all $x$. The solution set is $\mathbb{R}$.
b) $f(x) = x^2 - 8x + 16 = (x - 4)^2$ has $\Delta = 0$, $a = 1 > 0$: $f(x) \ge 0$, and $f(x) \le 0$ only when $x = 4$. The solution set is $\{4\}$.
c) $f(x) = x^2 - x - 6$ has two roots $x_1 = -2$; $x_2 = 3$ and $a = 1 > 0$, so $f(x) > 0$ when $x \in (-\infty; -2) \cup (3; +\infty)$. The solution set is $(-\infty; -2) \cup (3; +\infty)$.`
    ),
  },
  {
    id: 'vandung', page: 23, sectionId: 'muc-3', kind: 'vdung', level: 'advanced',
    name: T('Vận dụng (quả bóng ném lên)', 'Application (ball thrown up)'),
    problem: T(
      r`Độ cao so với mặt đất của một quả bóng được ném lên theo phương thẳng đứng được mô tả bởi hàm số bậc hai $h(t) = -4{,}9t^2 + 20t + 1$, ở đó độ cao $h(t)$ tính bằng mét và thời gian $t$ tính bằng giây. Trong khoảng thời điểm nào trong quá trình bay của nó, quả bóng sẽ ở độ cao trên $5\text{ m}$ so với mặt đất?`,
      r`The height above the ground of a ball thrown vertically upward is described by the quadratic function $h(t) = -4.9t^2 + 20t + 1$, where the height $h(t)$ is in meters and the time $t$ in seconds. During which time interval of its flight is the ball higher than $5\text{ m}$ above the ground?`
    ),
    hint: T(
      r`Cần $h(t) > 5$: chuyển vế được $-4{,}9t^2 + 20t - 4 > 0$, hay $4{,}9t^2 - 20t + 4 < 0$.
Tìm hai nghiệm bằng $\Delta'$ ($b' = -10$).
Tam thức có $a > 0$ nên nhỏ hơn $0$ ở giữa hai nghiệm.`,
      r`We need $h(t) > 5$: moving terms gives $-4.9t^2 + 20t - 4 > 0$, i.e. $4.9t^2 - 20t + 4 < 0$.
Find the two roots with $\Delta'$ ($b' = -10$).
The trinomial has $a > 0$, so it is negative between the roots.`
    ),
    solution: T(
      r`$h(t) > 5 \iff -4{,}9t^2 + 20t + 1 > 5 \iff 4{,}9t^2 - 20t + 4 < 0$.
$\Delta' = (-10)^2 - 4{,}9 \cdot 4 = 100 - 19{,}6 = 80{,}4 > 0$; hai nghiệm $t_{1,2} = \dfrac{10 \mp \sqrt{80{,}4}}{4{,}9}$, tức $t_1 \approx 0{,}21$ và $t_2 \approx 3{,}87$. Vì $a = 4{,}9 > 0$ nên tam thức âm khi $t_1 < t < t_2$.
Vậy quả bóng ở độ cao trên $5\text{ m}$ trong khoảng thời gian từ khoảng $0{,}21$ giây đến khoảng $3{,}87$ giây sau khi ném.`,
      r`$h(t) > 5 \iff -4.9t^2 + 20t + 1 > 5 \iff 4.9t^2 - 20t + 4 < 0$.
$\Delta' = (-10)^2 - 4.9 \cdot 4 = 100 - 19.6 = 80.4 > 0$; the roots are $t_{1,2} = \dfrac{10 \mp \sqrt{80.4}}{4.9}$, that is $t_1 \approx 0.21$ and $t_2 \approx 3.87$. Since $a = 4.9 > 0$ the trinomial is negative when $t_1 < t < t_2$.
So the ball is higher than $5\text{ m}$ from about $0.21$ seconds to about $3.87$ seconds after the throw.`
    ),
    plots: [{
      title: T('$h(t)$ và mức $5\\text{ m}$', '$h(t)$ and the $5\\text{ m}$ level'),
      xRange: [-0.3, 4.5], yRange: [-2, 24],
      curves: [{ expr: '-4.9*x^2+20*x+1', from: 0, to: 4.15 }, { expr: '5', from: 0, to: 4.15 }],
    }],
    teacherNote: 'Đáp số làm tròn ≈ (0,21; 3,87) giây; đối chiếu đáp án sách giáo viên.',
  },

  // ---------------- TRANG 24 ----------------
  {
    id: 'bt-6-15', page: 24, sectionId: 'bai-tap', kind: 'bt', level: 'basic',
    name: T('Bài 6.15', 'Exercise 6.15'),
    problem: T(
      r`Xét dấu các tam thức bậc hai sau:
a) $3x^2 - 4x + 1$;  b) $x^2 + 2x + 1$;
c) $-x^2 + 3x - 2$;  d) $-x^2 + x - 1$.`,
      r`Study the sign of each quadratic trinomial:
a) $3x^2 - 4x + 1$;  b) $x^2 + 2x + 1$;
c) $-x^2 + 3x - 2$;  d) $-x^2 + x - 1$.`
    ),
    hint: T(
      r`Với mỗi tam thức: tính $\Delta$, tìm nghiệm (nếu có), xét dấu của $a$, rồi dùng định lí.`,
      r`For each trinomial: compute $\Delta$, find the roots (if any), check the sign of $a$, then use the theorem.`
    ),
    solution: T(
      r`a) $\Delta = 16 - 12 = 4 > 0$, nghiệm $x_1 = \dfrac{1}{3}$, $x_2 = 1$, $a = 3 > 0$: dương trên $\left(-\infty; \dfrac{1}{3}\right) \cup (1; +\infty)$, âm trên $\left(\dfrac{1}{3}; 1\right)$.
b) $x^2 + 2x + 1 = (x + 1)^2$: $\Delta = 0$, $a = 1 > 0$: dương với mọi $x \ne -1$, bằng $0$ tại $x = -1$.
c) $\Delta = 9 - 8 = 1 > 0$, nghiệm $x_1 = 1$, $x_2 = 2$, $a = -1 < 0$: âm trên $(-\infty; 1) \cup (2; +\infty)$, dương trên $(1; 2)$.
d) $\Delta = 1 - 4 = -3 < 0$, $a = -1 < 0$: âm với mọi $x \in \mathbb{R}$.`,
      r`a) $\Delta = 16 - 12 = 4 > 0$, roots $x_1 = \dfrac{1}{3}$, $x_2 = 1$, $a = 3 > 0$: positive on $\left(-\infty; \dfrac{1}{3}\right) \cup (1; +\infty)$, negative on $\left(\dfrac{1}{3}; 1\right)$.
b) $x^2 + 2x + 1 = (x + 1)^2$: $\Delta = 0$, $a = 1 > 0$: positive for every $x \ne -1$, equal to $0$ at $x = -1$.
c) $\Delta = 9 - 8 = 1 > 0$, roots $x_1 = 1$, $x_2 = 2$, $a = -1 < 0$: negative on $(-\infty; 1) \cup (2; +\infty)$, positive on $(1; 2)$.
d) $\Delta = 1 - 4 = -3 < 0$, $a = -1 < 0$: negative for all $x \in \mathbb{R}$.`
    ),
  },
  {
    id: 'bt-6-16', page: 24, sectionId: 'bai-tap', kind: 'bt', level: 'standard',
    name: T('Bài 6.16', 'Exercise 6.16'),
    problem: T(
      r`Giải các bất phương trình bậc hai:
a) $x^2 - 1 \ge 0$;  b) $x^2 - 2x - 1 < 0$;
c) $-3x^2 + 12x + 1 \le 0$;  d) $5x^2 + x + 1 \ge 0$.`,
      r`Solve the quadratic inequalities:
a) $x^2 - 1 \ge 0$;  b) $x^2 - 2x - 1 < 0$;
c) $-3x^2 + 12x + 1 \le 0$;  d) $5x^2 + x + 1 \ge 0$.`
    ),
    hint: T(
      r`a) $x^2 - 1 = (x - 1)(x + 1)$.
b), c) có $b$ chẵn: dùng $\Delta'$.
d) $\Delta = 1 - 20 < 0$ và $a > 0$: dấu của vế trái?`,
      r`a) $x^2 - 1 = (x - 1)(x + 1)$.
b), c) have even $b$: use $\Delta'$.
d) $\Delta = 1 - 20 < 0$ and $a > 0$: what is the sign of the left side?`
    ),
    solution: T(
      r`a) Nghiệm $x = \pm 1$, $a = 1 > 0$; $f(x) \ge 0$ ngoài hai nghiệm: tập nghiệm $(-\infty; -1] \cup [1; +\infty)$.
b) $\Delta' = 1 + 1 = 2 > 0$, nghiệm $x = 1 \pm \sqrt{2}$, $a = 1 > 0$; $f(x) < 0$ ở giữa: tập nghiệm $(1 - \sqrt{2}; 1 + \sqrt{2})$.
c) $\Delta' = 36 + 3 = 39 > 0$, nghiệm $x_{1,2} = \dfrac{6 \mp \sqrt{39}}{3}$, $a = -3 < 0$; $f(x) \le 0$ ngoài hai nghiệm (kể cả nghiệm): tập nghiệm $\left(-\infty; \dfrac{6 - \sqrt{39}}{3}\right] \cup \left[\dfrac{6 + \sqrt{39}}{3}; +\infty\right)$.
d) $\Delta = -19 < 0$, $a = 5 > 0$ nên $5x^2 + x + 1 > 0$ với mọi $x$. Tập nghiệm là $\mathbb{R}$.`,
      r`a) Roots $x = \pm 1$, $a = 1 > 0$; $f(x) \ge 0$ outside the roots: solution set $(-\infty; -1] \cup [1; +\infty)$.
b) $\Delta' = 1 + 1 = 2 > 0$, roots $x = 1 \pm \sqrt{2}$, $a = 1 > 0$; $f(x) < 0$ in between: solution set $(1 - \sqrt{2}; 1 + \sqrt{2})$.
c) $\Delta' = 36 + 3 = 39 > 0$, roots $x_{1,2} = \dfrac{6 \mp \sqrt{39}}{3}$, $a = -3 < 0$; $f(x) \le 0$ outside the roots (roots included): solution set $\left(-\infty; \dfrac{6 - \sqrt{39}}{3}\right] \cup \left[\dfrac{6 + \sqrt{39}}{3}; +\infty\right)$.
d) $\Delta = -19 < 0$, $a = 5 > 0$, so $5x^2 + x + 1 > 0$ for all $x$. The solution set is $\mathbb{R}$.`
    ),
  },
  {
    id: 'bt-6-17', page: 24, sectionId: 'bai-tap', kind: 'bt', level: 'advanced',
    name: T('Bài 6.17 (tham số m)', 'Exercise 6.17 (parameter m)'),
    problem: T(
      r`Tìm các giá trị của tham số $m$ để tam thức bậc hai sau dương với mọi $x \in \mathbb{R}$: $x^2 + (m + 1)x + 2m + 3$.`,
      r`Find the values of the parameter $m$ such that the following quadratic trinomial is positive for all $x \in \mathbb{R}$: $x^2 + (m + 1)x + 2m + 3$.`
    ),
    hint: T(
      r`Hệ số $a = 1 > 0$ nên tam thức dương với mọi $x$ khi và chỉ khi $\Delta < 0$.
Tính $\Delta = (m + 1)^2 - 4(2m + 3)$ rồi giải bất phương trình bậc hai theo $m$.`,
      r`The coefficient $a = 1 > 0$, so the trinomial is positive for all $x$ if and only if $\Delta < 0$.
Compute $\Delta = (m + 1)^2 - 4(2m + 3)$ and solve the quadratic inequality in $m$.`
    ),
    solution: T(
      r`Tam thức có $a = 1 > 0$ nên dương với mọi $x \in \mathbb{R}$ khi và chỉ khi $\Delta < 0$.
$\Delta = (m + 1)^2 - 4(2m + 3) = m^2 + 2m + 1 - 8m - 12 = m^2 - 6m - 11$.
$\Delta < 0 \iff m^2 - 6m - 11 < 0$. Tam thức $m^2 - 6m - 11$ có $\Delta' = 9 + 11 = 20 > 0$, hai nghiệm $m = 3 \pm 2\sqrt{5}$, hệ số $1 > 0$ nên âm ở giữa hai nghiệm.
Vậy $3 - 2\sqrt{5} < m < 3 + 2\sqrt{5}$.`,
      r`The trinomial has $a = 1 > 0$, so it is positive for all $x \in \mathbb{R}$ if and only if $\Delta < 0$.
$\Delta = (m + 1)^2 - 4(2m + 3) = m^2 + 2m + 1 - 8m - 12 = m^2 - 6m - 11$.
$\Delta < 0 \iff m^2 - 6m - 11 < 0$. The trinomial $m^2 - 6m - 11$ has $\Delta' = 9 + 11 = 20 > 0$, roots $m = 3 \pm 2\sqrt{5}$, and coefficient $1 > 0$, so it is negative between the roots.
So $3 - 2\sqrt{5} < m < 3 + 2\sqrt{5}$.`
    ),
  },
  {
    id: 'bt-6-18', page: 24, sectionId: 'bai-tap', kind: 'bt', level: 'advanced',
    name: T('Bài 6.18 (vật ném xuống)', 'Exercise 6.18 (object thrown downward)'),
    problem: T(
      r`Một vật được ném theo phương thẳng đứng xuống dưới từ độ cao $320\text{ m}$ với vận tốc ban đầu $v_0 = 20\text{ m/s}$. Hỏi sau ít nhất bao nhiêu giây, vật đó cách mặt đất không quá $100\text{ m}$? Giả thiết rằng sức cản của không khí là không đáng kể.`,
      r`An object is thrown vertically downward from a height of $320\text{ m}$ with initial speed $v_0 = 20\text{ m/s}$. After at least how many seconds is the object at most $100\text{ m}$ above the ground? Assume that air resistance is negligible.`
    ),
    hint: T(
      r`Dùng công thức độ cao (Em có biết, Bài 16): $y(t) = y_0 + v_0 t - \dfrac{1}{2}gt^2$ với $g \approx 9{,}8\text{ m/s}^2$. Ném xuống nên vận tốc ban đầu hướng xuống, lấy $v_0 = -20$.
Lập bất phương trình $y(t) \le 100$ rồi giải bằng định lí về dấu.`,
      r`Use the height formula (Did you know?, Lesson 16): $y(t) = y_0 + v_0 t - \dfrac{1}{2}gt^2$ with $g \approx 9.8\text{ m/s}^2$. The object is thrown downward, so take $v_0 = -20$.
Set up $y(t) \le 100$ and solve with the sign theorem.`
    ),
    solution: T(
      r`Chọn chiều dương hướng lên. Độ cao của vật: $y(t) = 320 - 20t - 4{,}9t^2$ (với $g = 9{,}8$).
$y(t) \le 100 \iff 4{,}9t^2 + 20t - 220 \ge 0$.
Tam thức $4{,}9t^2 + 20t - 220$ có $\Delta' = 100 + 4{,}9 \cdot 220 = 1178 > 0$, hai nghiệm $t = \dfrac{-10 \pm \sqrt{1178}}{4{,}9}$, tức $t \approx -9{,}04$ hoặc $t \approx 4{,}96$. Vì $a > 0$ và $t \ge 0$ nên $y(t) \le 100$ khi $t \ge 4{,}96$.
Vậy sau ít nhất khoảng $4{,}96$ giây (xấp xỉ $5$ giây) vật cách mặt đất không quá $100\text{ m}$.`,
      r`Take the upward direction as positive. The height of the object is $y(t) = 320 - 20t - 4.9t^2$ (with $g = 9.8$).
$y(t) \le 100 \iff 4.9t^2 + 20t - 220 \ge 0$.
The trinomial $4.9t^2 + 20t - 220$ has $\Delta' = 100 + 4.9 \cdot 220 = 1178 > 0$, roots $t = \dfrac{-10 \pm \sqrt{1178}}{4.9}$, that is $t \approx -9.04$ or $t \approx 4.96$. Since $a > 0$ and $t \ge 0$, we get $y(t) \le 100$ when $t \ge 4.96$.
So after at least about $4.96$ seconds (approximately $5$ seconds) the object is at most $100\text{ m}$ above the ground.`
    ),
    plots: [{
      title: T('Độ cao $y(t)$ và mức $100\\text{ m}$', 'Height $y(t)$ and the $100\\text{ m}$ level'),
      xRange: [-0.5, 8.5], yRange: [-20, 340],
      curves: [{ expr: '320-20*x-4.9*x^2', from: 0, to: 8.2 }, { expr: '100', from: 0, to: 8.2 }],
    }],
    teacherNote: 'Phụ thuộc g ≈ 9,8 m/s² (công thức ở Em có biết, Bài 16). Đáp số ≈ 4,96 s; đối chiếu đáp án sách giáo viên (có thể làm tròn 5 s).',
  },
  {
    id: 'bt-6-19', page: 24, sectionId: 'bai-tap', kind: 'bt', level: 'advanced',
    name: T('Bài 6.19 (hai hình tròn nhỏ)', 'Exercise 6.19 (two small circles)'),
    problem: T(
      r`Xét đường tròn đường kính $AB = 4$ và một điểm $M$ di chuyển trên đoạn $AB$, đặt $AM = x$ (H.6.19). Xét hai đường tròn đường kính $AM$ và $MB$. Kí hiệu $S(x)$ là diện tích phần hình phẳng nằm trong hình tròn lớn và nằm ngoài hai hình tròn nhỏ. Xác định các giá trị của $x$ để diện tích $S(x)$ không vượt quá một nửa tổng diện tích hai hình tròn nhỏ.`,
      r`Consider a circle with diameter $AB = 4$ and a point $M$ moving on segment $AB$, with $AM = x$ (Fig. 6.19). Consider the two circles with diameters $AM$ and $MB$. Let $S(x)$ be the area of the region inside the large circle and outside the two small circles. Find the values of $x$ for which $S(x)$ does not exceed half the total area of the two small circles.`
    ),
    hint: T(
      r`Bán kính: hình tròn lớn $2$; hai hình tròn nhỏ $\dfrac{x}{2}$ và $\dfrac{4 - x}{2}$ ($0 < x < 4$).
Diện tích hình tròn bán kính $r$ là $\pi r^2$.
$S(x) = $ (diện tích hình tròn lớn) $-$ (tổng diện tích hai hình tròn nhỏ). Lập bất phương trình $S(x) \le \dfrac{1}{2}(\text{tổng hai hình tròn nhỏ})$.`,
      r`Radii: the large circle $2$; the small circles $\dfrac{x}{2}$ and $\dfrac{4 - x}{2}$ ($0 < x < 4$).
The area of a circle of radius $r$ is $\pi r^2$.
$S(x) = $ (large circle area) $-$ (sum of the two small areas). Set up $S(x) \le \dfrac{1}{2}(\text{sum of the small areas})$.`
    ),
    solution: T(
      r`Diện tích hình tròn lớn: $\pi \cdot 2^2 = 4\pi$. Tổng diện tích hai hình tròn nhỏ: $T(x) = \pi\dfrac{x^2}{4} + \pi\dfrac{(4 - x)^2}{4} = \dfrac{\pi}{2}(x^2 - 4x + 8)$.
$S(x) = 4\pi - T(x) = \dfrac{\pi}{2}(4x - x^2)$ với $0 < x < 4$.
Điều kiện $S(x) \le \dfrac{1}{2}T(x)$: $\dfrac{\pi}{2}(4x - x^2) \le \dfrac{\pi}{4}(x^2 - 4x + 8) \iff 2(4x - x^2) \le x^2 - 4x + 8 \iff 3x^2 - 12x + 8 \ge 0$.
Tam thức $3x^2 - 12x + 8$ có $\Delta' = 36 - 24 = 12 > 0$, hai nghiệm $x = 2 \pm \dfrac{2\sqrt{3}}{3}$ (khoảng $0{,}85$ và $3{,}15$), $a = 3 > 0$ nên dương ngoài hai nghiệm.
Kết hợp $0 < x < 4$: $0 < x \le 2 - \dfrac{2\sqrt{3}}{3}$ hoặc $2 + \dfrac{2\sqrt{3}}{3} \le x < 4$.`,
      r`Area of the large circle: $\pi \cdot 2^2 = 4\pi$. Total area of the two small circles: $T(x) = \pi\dfrac{x^2}{4} + \pi\dfrac{(4 - x)^2}{4} = \dfrac{\pi}{2}(x^2 - 4x + 8)$.
$S(x) = 4\pi - T(x) = \dfrac{\pi}{2}(4x - x^2)$ for $0 < x < 4$.
Condition $S(x) \le \dfrac{1}{2}T(x)$: $\dfrac{\pi}{2}(4x - x^2) \le \dfrac{\pi}{4}(x^2 - 4x + 8) \iff 2(4x - x^2) \le x^2 - 4x + 8 \iff 3x^2 - 12x + 8 \ge 0$.
The trinomial $3x^2 - 12x + 8$ has $\Delta' = 36 - 24 = 12 > 0$, roots $x = 2 \pm \dfrac{2\sqrt{3}}{3}$ (about $0.85$ and $3.15$), $a = 3 > 0$, so it is positive outside the roots.
Combined with $0 < x < 4$: $0 < x \le 2 - \dfrac{2\sqrt{3}}{3}$ or $2 + \dfrac{2\sqrt{3}}{3} \le x < 4$.`
    ),
    plots: [{
      title: T('$S(x)$ và nửa tổng diện tích hai hình tròn nhỏ', '$S(x)$ and half the total area of the two small circles'),
      xRange: [-0.3, 4.3], yRange: [-0.5, 7],
      curves: [
        { expr: '1.570796*x*(4-x)', from: 0, to: 4, openFrom: true, openTo: true },
        { expr: '0.785398*(x^2-4*x+8)', from: 0, to: 4 },
      ],
    }],
    teacherNote: 'Hình 6.19 bán kính hình tròn lớn là 2 (đường kính AB = 4). Đối chiếu đáp án sách giáo viên.',
  },
];

// ---------------------------------------------------------------------
// 6. LUYỆN TẬP (Tab 4) – 3 dạng theo cấu trúc mới
//    lv: 'nb' = Nhận biết · 'th' = Thông hiểu · 'vd' = Vận dụng
// ---------------------------------------------------------------------
export type Lv = 'nb' | 'th' | 'vd';

export const QUIZ = {
  // PHẦN I – Trắc nghiệm nhiều lựa chọn (6 câu: 3 nhận biết + 3 thông hiểu). correctIndex: 0=A, 1=B, 2=C, 3=D
  multipleChoice: [
    {
      id: 'mcq-1', lv: 'nb' as Lv,
      question: T(r`Biểu thức nào sau đây là tam thức bậc hai?`, r`Which of the following expressions is a quadratic trinomial?`),
      options: [
        T(r`$2x + 1$`, r`$2x + 1$`),
        T(r`$-3x^2 + x - 4$`, r`$-3x^2 + x - 4$`),
        T(r`$x^3 - x$`, r`$x^3 - x$`),
        T(r`$\dfrac{1}{x^2} + 1$`, r`$\dfrac{1}{x^2} + 1$`),
      ],
      correctIndex: 1,
      explanation: T(
        r`Tam thức bậc hai có dạng $ax^2 + bx + c$ với $a \ne 0$. $-3x^2 + x - 4$ có $a = -3$, $b = 1$, $c = -4$.`,
        r`A quadratic trinomial has the form $ax^2 + bx + c$ with $a \ne 0$. $-3x^2 + x - 4$ has $a = -3$, $b = 1$, $c = -4$.`
      ),
    },
    {
      id: 'mcq-2', lv: 'nb' as Lv,
      question: T(
        r`Biệt thức $\Delta$ của tam thức $ax^2 + bx + c$ ($a \ne 0$) là:`,
        r`The discriminant $\Delta$ of the trinomial $ax^2 + bx + c$ ($a \ne 0$) is:`
      ),
      options: [
        T(r`$b^2 - 4ac$`, r`$b^2 - 4ac$`),
        T(r`$b^2 - ac$`, r`$b^2 - ac$`),
        T(r`$4ac - b^2$`, r`$4ac - b^2$`),
        T(r`$b^2 + 4ac$`, r`$b^2 + 4ac$`),
      ],
      correctIndex: 0,
      explanation: T(
        r`$\Delta = b^2 - 4ac$; còn $b'^2 - ac$ là biệt thức thu gọn $\Delta'$ (với $b = 2b'$).`,
        r`$\Delta = b^2 - 4ac$; while $b'^2 - ac$ is the reduced discriminant $\Delta'$ (with $b = 2b'$).`
      ),
    },
    {
      id: 'mcq-3', lv: 'nb' as Lv,
      question: T(
        r`Nếu tam thức bậc hai $f(x) = ax^2 + bx + c$ có $\Delta < 0$ thì:`,
        r`If the quadratic trinomial $f(x) = ax^2 + bx + c$ has $\Delta < 0$, then:`
      ),
      options: [
        T(r`$f(x)$ cùng dấu với $a$ với mọi $x \in \mathbb{R}$`, r`$f(x)$ has the same sign as $a$ for all $x \in \mathbb{R}$`),
        T(r`$f(x)$ trái dấu với $a$ với mọi $x \in \mathbb{R}$`, r`$f(x)$ has the opposite sign to $a$ for all $x \in \mathbb{R}$`),
        T(r`$f(x)$ có hai nghiệm phân biệt`, r`$f(x)$ has two distinct roots`),
        T(r`$f(x) = 0$ tại một điểm`, r`$f(x) = 0$ at one point`),
      ],
      correctIndex: 0,
      explanation: T(
        r`Theo định lí về dấu: $\Delta < 0$ thì $f(x)$ vô nghiệm và cùng dấu với hệ số $a$ với mọi $x \in \mathbb{R}$.`,
        r`By the sign theorem: if $\Delta < 0$, then $f(x)$ has no roots and has the same sign as $a$ for all $x \in \mathbb{R}$.`
      ),
    },
    {
      id: 'mcq-4', lv: 'th' as Lv,
      question: T(
        r`Tập nghiệm của bất phương trình $x^2 - 5x + 6 < 0$ là:`,
        r`The solution set of the inequality $x^2 - 5x + 6 < 0$ is:`
      ),
      options: [
        T(r`$(2; 3)$`, r`$(2; 3)$`),
        T(r`$(-\infty; 2) \cup (3; +\infty)$`, r`$(-\infty; 2) \cup (3; +\infty)$`),
        T(r`$[2; 3]$`, r`$[2; 3]$`),
        T(r`$\mathbb{R}$`, r`$\mathbb{R}$`),
      ],
      correctIndex: 0,
      explanation: T(
        r`$x^2 - 5x + 6$ có hai nghiệm $2$ và $3$, $a = 1 > 0$ nên âm trong khoảng hai nghiệm: $(2; 3)$ (không lấy đầu mút vì dấu $<$).`,
        r`$x^2 - 5x + 6$ has roots $2$ and $3$ and $a = 1 > 0$, so it is negative between the roots: $(2; 3)$ (endpoints excluded because of $<$).`
      ),
    },
    {
      id: 'mcq-5', lv: 'th' as Lv,
      question: T(
        r`Tập nghiệm của bất phương trình $-x^2 + 4x - 4 \ge 0$ là:`,
        r`The solution set of the inequality $-x^2 + 4x - 4 \ge 0$ is:`
      ),
      options: [
        T(r`$\mathbb{R}$`, r`$\mathbb{R}$`),
        T(r`$\{2\}$`, r`$\{2\}$`),
        T(r`$\varnothing$`, r`$\varnothing$`),
        T(r`$(-\infty; 2) \cup (2; +\infty)$`, r`$(-\infty; 2) \cup (2; +\infty)$`),
      ],
      correctIndex: 1,
      explanation: T(
        r`$-x^2 + 4x - 4 = -(x - 2)^2 \le 0$, bằng $0$ chỉ khi $x = 2$. Do đó $-(x - 2)^2 \ge 0$ chỉ khi $x = 2$: tập nghiệm là $\{2\}$ (ứng với $\Delta = 0$, $a < 0$).`,
        r`$-x^2 + 4x - 4 = -(x - 2)^2 \le 0$, equal to $0$ only when $x = 2$. So $-(x - 2)^2 \ge 0$ only when $x = 2$: the solution set is $\{2\}$ (case $\Delta = 0$, $a < 0$).`
      ),
    },
    {
      id: 'mcq-6', lv: 'th' as Lv,
      question: T(
        r`Khẳng định nào đúng về tam thức $f(x) = 2x^2 - 3x + 5$?`,
        r`Which statement is true about the trinomial $f(x) = 2x^2 - 3x + 5$?`
      ),
      options: [
        T(r`$f(x) > 0$ với mọi $x \in \mathbb{R}$`, r`$f(x) > 0$ for all $x \in \mathbb{R}$`),
        T(r`$f(x) < 0$ với mọi $x \in \mathbb{R}$`, r`$f(x) < 0$ for all $x \in \mathbb{R}$`),
        T(r`$f(x)$ có hai nghiệm phân biệt`, r`$f(x)$ has two distinct roots`),
        T(r`$f(x)$ đổi dấu trên $\mathbb{R}$`, r`$f(x)$ changes sign on $\mathbb{R}$`),
      ],
      correctIndex: 0,
      explanation: T(
        r`$\Delta = 9 - 40 = -31 < 0$ và $a = 2 > 0$ nên $f(x) > 0$ với mọi $x$ (không có nghiệm, không đổi dấu).`,
        r`$\Delta = 9 - 40 = -31 < 0$ and $a = 2 > 0$, so $f(x) > 0$ for all $x$ (no roots, no sign change).`
      ),
    },
  ],

  // PHẦN II – Đúng/Sai (2 câu, mỗi câu 4 ý). Điểm mỗi câu: 1 ý đúng 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1,0
  trueFalse: [
    {
      id: 'tf-1', lv: 'th' as Lv,
      stem: T(
        r`Cho tam thức bậc hai $f(x) = x^2 - 3x + 2$. Xét tính đúng sai của các khẳng định sau:`,
        r`Given the quadratic trinomial $f(x) = x^2 - 3x + 2$. Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`$f(x)$ có hai nghiệm phân biệt $x = 1$ và $x = 2$.`, r`$f(x)$ has two distinct roots $x = 1$ and $x = 2$.`), isTrue: true,
          explanation: T(r`$\Delta = 9 - 8 = 1 > 0$; $x = \dfrac{3 \pm 1}{2}$, tức $x = 1$ và $x = 2$.`, r`$\Delta = 9 - 8 = 1 > 0$; $x = \dfrac{3 \pm 1}{2}$, that is $x = 1$ and $x = 2$.`),
        },
        {
          text: T(r`$f(x) > 0$ khi $x \in (-\infty; 1) \cup (2; +\infty)$.`, r`$f(x) > 0$ when $x \in (-\infty; 1) \cup (2; +\infty)$.`), isTrue: true,
          explanation: T(r`$a = 1 > 0$: cùng dấu với $a$ (dương) ở ngoài hai nghiệm.`, r`$a = 1 > 0$: same sign as $a$ (positive) outside the roots.`),
        },
        {
          text: T(r`Tập nghiệm của bất phương trình $f(x) \le 0$ là $(1; 2)$.`, r`The solution set of $f(x) \le 0$ is $(1; 2)$.`), isTrue: false,
          explanation: T(r`Dấu “$\le$” lấy cả đầu mút nên tập nghiệm là $[1; 2]$, không phải $(1; 2)$.`, r`The sign “$\le$” includes the endpoints, so the solution set is $[1; 2]$, not $(1; 2)$.`),
        },
        {
          text: T(r`$f\left(\dfrac{3}{2}\right) < 0$.`, r`$f\left(\dfrac{3}{2}\right) < 0$.`), isTrue: true,
          explanation: T(r`$f\left(\dfrac{3}{2}\right) = \dfrac{9}{4} - \dfrac{9}{2} + 2 = -\dfrac{1}{4} < 0$ (nằm giữa hai nghiệm nên trái dấu với $a$).`, r`$f\left(\dfrac{3}{2}\right) = \dfrac{9}{4} - \dfrac{9}{2} + 2 = -\dfrac{1}{4} < 0$ (it lies between the roots, so it has the sign opposite to $a$).`),
        },
      ],
    },
    {
      id: 'tf-2', lv: 'vd' as Lv,
      stem: T(
        r`Độ cao (so với mặt đất) của một quả bóng được ném lên theo phương thẳng đứng là $h(t) = -5t^2 + 20t$ ($\text{m}$), $t \ge 0$ là thời gian tính bằng giây. Xét tính đúng sai của các khẳng định sau:`,
        r`The height (above the ground) of a ball thrown vertically upward is $h(t) = -5t^2 + 20t$ ($\text{m}$), where $t \ge 0$ is the time in seconds. Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`Quả bóng đạt độ cao lớn nhất $20\text{ m}$ tại thời điểm $t = 2\text{ s}$.`, r`The ball reaches its maximum height $20\text{ m}$ at time $t = 2\text{ s}$.`), isTrue: true,
          explanation: T(r`Đỉnh: $t = -\dfrac{20}{-10} = 2$; $h(2) = -20 + 40 = 20$.`, r`Vertex: $t = -\dfrac{20}{-10} = 2$; $h(2) = -20 + 40 = 20$.`),
        },
        {
          text: T(r`Quả bóng chạm đất trở lại sau $4$ giây.`, r`The ball returns to the ground after $4$ seconds.`), isTrue: true,
          explanation: T(r`$h(t) = 0 \iff -5t(t - 4) = 0 \iff t = 0$ hoặc $t = 4$.`, r`$h(t) = 0 \iff -5t(t - 4) = 0 \iff t = 0$ or $t = 4$.`),
        },
        {
          text: T(r`Quả bóng ở độ cao trên $15\text{ m}$ khi $1 < t < 3$.`, r`The ball is higher than $15\text{ m}$ when $1 < t < 3$.`), isTrue: true,
          explanation: T(r`$-5t^2 + 20t > 15 \iff t^2 - 4t + 3 < 0 \iff 1 < t < 3$.`, r`$-5t^2 + 20t > 15 \iff t^2 - 4t + 3 < 0 \iff 1 < t < 3$.`),
        },
        {
          text: T(r`Quả bóng ở độ cao không quá $15\text{ m}$ khi $1 \le t \le 3$.`, r`The ball is at most $15\text{ m}$ high when $1 \le t \le 3$.`), isTrue: false,
          explanation: T(r`$h(t) \le 15 \iff t^2 - 4t + 3 \ge 0 \iff t \le 1$ hoặc $t \ge 3$ (với $0 \le t \le 4$). Trong khoảng $1 < t < 3$ bóng cao hơn $15\text{ m}$.`, r`$h(t) \le 15 \iff t^2 - 4t + 3 \ge 0 \iff t \le 1$ or $t \ge 3$ (for $0 \le t \le 4$). For $1 < t < 3$ the ball is higher than $15\text{ m}$.`),
        },
      ],
    },
  ],

  // PHẦN III – Trả lời ngắn (4 câu: 2 thông hiểu + 2 vận dụng). Nhận: số nguyên/thập phân/phân số; dấu , hoặc . đều được
  shortAnswer: [
    {
      id: 'sa-1', lv: 'th' as Lv,
      question: T(
        r`Tìm số nghiệm nguyên của bất phương trình $x^2 - 4x - 5 < 0$.`,
        r`Find the number of integer solutions of the inequality $x^2 - 4x - 5 < 0$.`
      ),
      answer: '5', acceptedAnswers: ['5'],
      explanation: T(
        r`$x^2 - 4x - 5 = (x + 1)(x - 5)$ có hai nghiệm $-1$ và $5$, $a > 0$ nên $f(x) < 0 \iff -1 < x < 5$. Các số nguyên: $0, 1, 2, 3, 4$ — có $5$ số.`,
        r`$x^2 - 4x - 5 = (x + 1)(x - 5)$ has roots $-1$ and $5$, $a > 0$, so $f(x) < 0 \iff -1 < x < 5$. The integers are $0, 1, 2, 3, 4$ — that is $5$ numbers.`
      ),
    },
    {
      id: 'sa-2', lv: 'th' as Lv,
      question: T(
        r`Tính tổng các nghiệm nguyên của bất phương trình $-x^2 + x + 6 \ge 0$.`,
        r`Find the sum of the integer solutions of the inequality $-x^2 + x + 6 \ge 0$.`
      ),
      answer: '3', acceptedAnswers: ['3'],
      explanation: T(
        r`$-x^2 + x + 6$ có hai nghiệm $-2$ và $3$, $a = -1 < 0$ nên $f(x) \ge 0 \iff -2 \le x \le 3$. Các số nguyên: $-2, -1, 0, 1, 2, 3$, tổng bằng $3$.`,
        r`$-x^2 + x + 6$ has roots $-2$ and $3$, $a = -1 < 0$, so $f(x) \ge 0 \iff -2 \le x \le 3$. The integers are $-2, -1, 0, 1, 2, 3$, with sum $3$.`
      ),
    },
    {
      id: 'sa-3', lv: 'vd' as Lv,
      question: T(
        r`Tìm giá trị nguyên nhỏ nhất của tham số $m$ để tam thức $x^2 - 6x + m$ dương với mọi $x \in \mathbb{R}$.`,
        r`Find the smallest integer value of the parameter $m$ such that the trinomial $x^2 - 6x + m$ is positive for all $x \in \mathbb{R}$.`
      ),
      answer: '10', acceptedAnswers: ['10'],
      explanation: T(
        r`$a = 1 > 0$ nên cần $\Delta < 0$: $\Delta = 36 - 4m < 0 \iff m > 9$. Số nguyên nhỏ nhất thoả mãn là $m = 10$.`,
        r`$a = 1 > 0$, so we need $\Delta < 0$: $\Delta = 36 - 4m < 0 \iff m > 9$. The smallest integer satisfying this is $m = 10$.`
      ),
    },
    {
      id: 'sa-4', lv: 'vd' as Lv,
      question: T(
        r`Trong bài toán rào vườn, diện tích mảnh đất là $S(x) = -2x^2 + 20x$ ($\text{m}^2$) với $0 < x < 10$ ($x$ nguyên, tính bằng mét). Có bao nhiêu giá trị nguyên của $x$ để diện tích không nhỏ hơn $32\text{ m}^2$?`,
        r`In the fencing problem, the area is $S(x) = -2x^2 + 20x$ ($\text{m}^2$) with $0 < x < 10$ ($x$ an integer, in meters). For how many integer values of $x$ is the area at least $32\text{ m}^2$?`
      ),
      answer: '7', acceptedAnswers: ['7'],
      explanation: T(
        r`$-2x^2 + 20x \ge 32 \iff x^2 - 10x + 16 \le 0 \iff 2 \le x \le 8$. Các số nguyên: $2, 3, 4, 5, 6, 7, 8$ — có $7$ giá trị (đều thuộc $(0; 10)$).`,
        r`$-2x^2 + 20x \ge 32 \iff x^2 - 10x + 16 \le 0 \iff 2 \le x \le 8$. The integers are $2, 3, 4, 5, 6, 7, 8$ — that is $7$ values (all in $(0; 10)$).`
      ),
    },
  ],
};

// ---------------------------------------------------------------------
// 7. NGỮ CẢNH CHO GIA SƯ AI (Tab 5) – dán vào systemInstruction
// ---------------------------------------------------------------------
export const TUTOR_CONTEXT = {
  scope: T(
    'Toán 10 – Kết nối tri thức với cuộc sống – Bài 17 Dấu của tam thức bậc hai (tr.19–24): tam thức bậc hai, biệt thức Δ và Δ′; định lí về dấu của tam thức bậc hai; bảng xét dấu; bất phương trình bậc hai và tập nghiệm; bài toán thực tế và bài toán tham số; giải bằng máy tính cầm tay.',
    'Grade 10 Mathematics – Knowledge Connects with Life – Lesson 17 The Sign of a Quadratic Trinomial (pp.19–24): quadratic trinomials, the discriminants Δ and Δ′; the sign theorem; sign tables; quadratic inequalities and solution sets; real-life and parameter problems; solving with a handheld calculator.'
  ),
  outOfScopeNote: T(
    'Nếu câu hỏi dùng kiến thức của bài sau (phương trình quy về phương trình bậc hai) hoặc định lí Viète, bất phương trình bậc cao, hãy nói rõ đó là kiến thức mở rộng.',
    'If a question needs later topics (equations reducible to quadratics), Vieta’s formulas or higher-degree inequalities, say clearly that it is extension knowledge.'
  ),
};
