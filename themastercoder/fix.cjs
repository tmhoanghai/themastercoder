const fs = require('fs');
const path = './src/data/lessons.ts';
let content = fs.readFileSync(path, 'utf8');

const targetStr = '      output: "Ket qua duyet BFS (bat dau tu dinh 2): 2 0 3 1",';
const endStr = '      output: "Thu tu Topo cua do thi la: 5 4 2 3 1 0",';

const startIndex = content.indexOf(targetStr);
const endIndex = content.indexOf(endStr, startIndex) + endStr.length;

if (startIndex !== -1 && endIndex !== -1) {
  const replacement = '      output: "Ket qua duyet BFS (bat dau tu dinh 2): 2 0 3 1",\n' +
'      explanation: "Độ phức tạp O(V + E). Hướng dẫn khai báo: queue<int> q; Hàng đợi đảm bảo các đỉnh được thăm theo đúng thứ tự khoảng cách từ gốc. BFS luôn tìm thấy đường đi ngắn nhất (tính theo số cạnh) trong đồ thị không trọng số.",\n' +
'      simpleExplanation: "BFS giống như việc bạn tìm kiếm một người bạn trong đám đông: bạn hỏi những người đứng ngay cạnh mình trước, rồi mới nhờ họ hỏi những người đứng xa hơn.",\n' +
'      whenToUse: "Dùng để tìm đường đi ngắn nhất (số cạnh ít nhất), duyệt cây theo mức, kiểm tra đồ thị hai phía (Bipartite Graph).",\n' +
'      commonMistakes: "1. Quên đánh dấu đỉnh đã thăm (dẫn đến lặp vô hạn).\\n2. Đánh dấu đỉnh đã thăm khi LẤY RA khỏi hàng đợi thay vì khi CHO VÀO (làm tăng kích thước hàng đợi không cần thiết).",\n' +
'      quickTips: "Luôn đánh dấu visited[i] = true NGAY TRƯỚC KHI q.push(i) để tối ưu bộ nhớ và thời gian!",\n' +
'      steps: [\n' +
'        { line: 17, explanation: "Khởi tạo hàng đợi và cho đỉnh gốc vào." },\n' +
'        { line: 20, explanation: "Lấy đỉnh đầu tiên ra khỏi hàng đợi để xử lý." },\n' +
'        { line: 23, explanation: "Duyệt qua tất cả các đỉnh kề. Nếu chưa thăm, đánh dấu đã thăm và cho vào hàng đợi để xử lý sau." }\n' +
'      ]\n' +
'    },\n' +
'    quizzes: generateQuizzes("algo_45", "Duyệt theo chiều rộng (BFS)"),\n' +
'    practices: generatePractices("algo_45", "Duyệt theo chiều rộng (BFS)")\n' +
'  },\n' +
'  {\n' +
'    id: "algo_46",\n' +
'    title: "Sắp xếp Topo (Topological Sort)",\n' +
'    category: "ALGORITHM",\n' +
'    content: {\n' +
'      story: "Bạn đang xây nhà. Bạn không thể lợp mái trước khi xây tường, và không thể xây tường trước khi làm móng. Sắp xếp Topo giúp bạn tìm ra một thứ tự hợp lý để thực hiện các công việc có sự phụ thuộc lẫn nhau như vậy!",\n' +
'      concept: "Sắp xếp Topo của một đồ thị có hướng không chu trình (DAG) là một thứ tự tuyến tính của các đỉnh sao cho với mọi cạnh có hướng uv từ đỉnh u đến đỉnh v, u sẽ đứng trước v trong thứ tự đó.",\n' +
'      example: "Công việc: A(Móng) -> B(Tường) -> C(Mái). Thứ tự Topo: A, B, C.",\n' +
'      idea: "Có 2 cách phổ biến:\\n1. Dùng DFS: Duyệt DFS, khi một đỉnh đã thăm xong tất cả các đỉnh kề của nó, đẩy nó vào một ngăn xếp (Stack). Cuối cùng in ngăn xếp ra.\\n2. Thuật toán Kahn (BFS-based): Tính bán bậc vào (in-degree) của mọi đỉnh. Đưa các đỉnh có in-degree = 0 vào hàng đợi. Lấy ra, in ra, và giảm in-degree của các đỉnh kề. Nếu in-degree của đỉnh kề về 0, cho vào hàng đợi.",\n' +
'      code: "#include <iostream>\\n#include <vector>\\n#include <stack>\\nusing namespace std;\\n\\nclass Graph {\\n    int V;\\n    vector<vector<int>> adj;\\n    void topologicalSortUtil(int v, vector<bool>& visited, stack<int>& Stack);\\npublic:\\n    Graph(int V) : V(V), adj(V) {}\\n    void addEdge(int u, int v) { adj[u].push_back(v); }\\n    void topologicalSort();\\n};\\n\\nvoid Graph::topologicalSortUtil(int v, vector<bool>& visited, stack<int>& Stack) {\\n    visited[v] = true;\\n    for (int i : adj[v])\\n        if (!visited[i])\\n            topologicalSortUtil(i, visited, Stack);\\n    Stack.push(v);\\n}\\n\\nvoid Graph::topologicalSort() {\\n    stack<int> Stack;\\n    vector<bool> visited(V, false);\\n    for (int i = 0; i < V; i++)\\n        if (!visited[i])\\n            topologicalSortUtil(i, visited, Stack);\\n    while (!Stack.empty()) {\\n        cout << Stack.top() << \\" \\";\\n        Stack.pop();\\n    }\\n}\\n\\nint main() {\\n    Graph g(6);\\n    g.addEdge(5, 2); g.addEdge(5, 0); g.addEdge(4, 0);\\n    g.addEdge(4, 1); g.addEdge(2, 3); g.addEdge(3, 1);\\n    cout << \\"Thu tu Topo cua do thi la: \\";\\n    g.topologicalSort(); cout << endl;\\n    return 0;\\n}",\n' +
'      output: "Thu tu Topo cua do thi la: 5 4 2 3 1 0",';
  
  content = content.substring(0, startIndex) + replacement + content.substring(endIndex);
  fs.writeFileSync(path, content, 'utf8');
  console.log('Successfully replaced content.');
} else {
  console.log('Target content not found.');
}
