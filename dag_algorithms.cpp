#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

/*
Sample Input:
6 6
0 1
0 2
1 3
2 3
3 4
3 5
2 3 4 5 2 1

Sample Output:
Topological Order: 0 1 2 3 4 5
Total Execution Time: 13
Critical Path: 0 1 3 4
*/

struct GraphData {
  vector<vector<int>> adj;
  vector<int> indegree;
};

// Build adjacency list and indegree array in O(V + E).
GraphData buildGraph(int n, const vector<pair<int, int>>& edges) {
  GraphData graph;
  graph.adj.assign(n, {});
  graph.indegree.assign(n, 0);

  for (const auto& edge : edges) {
    int u = edge.first;
    int v = edge.second;
    graph.adj[u].push_back(v);
    graph.indegree[v]++;
  }

  return graph;
}

// Kahn's algorithm: returns topological order (possibly partial if cycle exists).
vector<int> topologicalSortKahn(int n, const vector<vector<int>>& adj,
                                vector<int> indegree) {
  queue<int> q;
  vector<int> order;
  order.reserve(n);

  for (int i = 0; i < n; i++) {
    if (indegree[i] == 0) {
      q.push(i);
    }
  }

  while (!q.empty()) {
    int node = q.front();
    q.pop();
    order.push_back(node);

    for (int next : adj[node]) {
      indegree[next]--;
      if (indegree[next] == 0) {
        q.push(next);
      }
    }
  }

  return order;
}

bool hasCycle(int n, const vector<int>& topoOrder) {
  return static_cast<int>(topoOrder.size()) != n;
}

struct CriticalPathResult {
  long long totalTime = 0;
  vector<int> path;
};

// Longest path in DAG with node weights using topo order + DP in O(V + E).
CriticalPathResult computeCriticalPath(
    int n, const vector<vector<int>>& adj, const vector<int>& topoOrder,
    const vector<long long>& weight) {
  const long long NEG_INF = -(1LL << 60);
  vector<long long> dist(n, NEG_INF);
  vector<int> parent(n, -1);

  // Identify source nodes by computing indegree from adjacency list.
  vector<int> indegree(n, 0);
  for (int u = 0; u < n; u++) {
    for (int v : adj[u]) {
      indegree[v]++;
    }
  }

  // Source nodes start with their own execution time.
  for (int node : topoOrder) {
    if (indegree[node] == 0) {
      dist[node] = weight[node];
    }
  }

  for (int u : topoOrder) {
    if (dist[u] == NEG_INF) {
      continue;
    }
    for (int v : adj[u]) {
      long long candidate = dist[u] + weight[v];
      if (candidate > dist[v]) {
        dist[v] = candidate;
        parent[v] = u;
      }
    }
  }

  int endNode = -1;
  long long best = 0;
  for (int node : topoOrder) {
    if (endNode == -1 || dist[node] > best) {
      best = dist[node];
      endNode = node;
    }
  }

  vector<int> path;
  while (endNode != -1) {
    path.push_back(endNode);
    endNode = parent[endNode];
  }
  reverse(path.begin(), path.end());

  return {best, path};
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);

  int n, m;
  cin >> n >> m;

  vector<pair<int, int>> edges;
  edges.reserve(m);
  for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    edges.push_back({u, v});
  }

  vector<long long> weight(n);
  for (int i = 0; i < n; i++) {
    cin >> weight[i];
  }

  GraphData graph = buildGraph(n, edges);
  vector<int> topoOrder = topologicalSortKahn(n, graph.adj, graph.indegree);

  if (hasCycle(n, topoOrder)) {
    cout << "Cycle detected. Invalid DAG\n";
    return 0;
  }

  CriticalPathResult result =
      computeCriticalPath(n, graph.adj, topoOrder, weight);

  cout << "Topological Order: ";
  for (int i = 0; i < n; i++) {
    cout << topoOrder[i] << (i + 1 == n ? '\n' : ' ');
  }

  cout << "Total Execution Time: " << result.totalTime << '\n';
  cout << "Critical Path: ";
  for (int i = 0; i < static_cast<int>(result.path.size()); i++) {
    cout << result.path[i] << (i + 1 == static_cast<int>(result.path.size())
                                   ? '\n'
                                  : ' ');
  }

  return 0;
}

