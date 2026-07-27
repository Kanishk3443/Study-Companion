import { StudyDocument } from '../types';

function createChunksFromText(text: string, chunkSize = 1000, overlap = 200) {
  const chunks = [];
  let start = 0;
  let index = 0;
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push({
      id: `chunk-${index}`,
      index,
      text: text.slice(start, end),
      startChar: start,
      endChar: end,
    });
    if (end === text.length) break;
    start += chunkSize - overlap;
    index++;
  }
  return chunks;
}

const mlNotesText = `
# Chapter 1: Introduction to Machine Learning & Deep Learning

Machine Learning (ML) is a subfield of artificial intelligence (AI) that focuses on building systems that learn from data to improve their performance over time without being explicitly programmed. 

## 1. Core Learning Paradigms
- Supervised Learning: The algorithm learns from labeled training data. Common tasks include Regression (predicting continuous values like house prices) and Classification (predicting discrete labels like email spam vs non-spam). Popular algorithms: Linear Regression, Logistic Regression, Support Vector Machines (SVM), Decision Trees, and Random Forests.
- Unsupervised Learning: The algorithm works with unlabeled data to discover hidden patterns or groupings. Common tasks: Clustering (K-Means, Hierarchical Clustering) and Dimensionality Reduction (PCA, t-SNE).
- Reinforcement Learning: An agent learns to make decisions by taking actions in an environment to maximize cumulative reward. Key concepts: State, Action, Reward, Policy, Q-Learning.

## 2. Neural Networks & Deep Learning Architecture
Deep Learning utilizes Artificial Neural Networks (ANNs) inspired by biological brain structures.
- Perceptron: The fundamental building block of a neural network. Computes a weighted sum of inputs plus a bias term, passed through an activation function $f(z) = f(\\sum w_i x_i + b)$.
- Activation Functions:
  - ReLU (Rectified Linear Unit): $f(x) = \\max(0, x)$. Prevents vanishing gradient problem in deep networks.
  - Sigmoid: $f(x) = \\frac{1}{1 + e^{-x}}$. Maps output between 0 and 1; ideal for binary classification probabilities.
  - Softmax: Converts raw logits into a normalized probability distribution across multiple classes.
- Forward Propagation & Backpropagation: Forward pass computes model predictions and loss function $L(\\theta)$. Backpropagation applies the Chain Rule of calculus to compute gradient of loss with respect to every weight $\\frac{\\partial L}{\\partial w}$, updating weights via Stochastic Gradient Descent (SGD) or Adam optimizer.

## 3. Transformer Architecture & Attention Mechanism
Introduced by Vaswani et al. (2017) in "Attention Is All You Need", Transformers replaced RNNs and LSTMs in Natural Language Processing (NLP).
- Scaled Dot-Product Attention: $Attention(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$.
- Multi-Head Attention: Computes attention multiple times in parallel with linear projections, allowing the model to jointly attend to information from different representation subspaces.
- Positional Encoding: Injects positional information about sequence ordering since Transformers process tokens in parallel rather than sequentially.
`;

const csNotesText = `
# Data Structures & Algorithms (DSA) Study Notes

## 1. Time & Space Complexity (Big-O Notation)
Big-O notation describes the upper bound of execution time or memory usage as input size $N$ grows toward infinity.
- $O(1)$ Constant Time: Hash table lookups, array index access.
- $O(\\log N)$ Logarithmic Time: Binary Search in sorted arrays, balanced Binary Search Tree operations.
- $O(N)$ Linear Time: Single loop traversal, Linear Search.
- $O(N \\log N)$ Linearithmic Time: Efficient sorting algorithms like Merge Sort, Quick Sort (average case), and Heap Sort.
- $O(N^2)$ Quadratic Time: Nested loops, Bubble Sort, Insertion Sort.

## 2. Fundamental Data Structures
- Arrays & Dynamic Arrays: Contiguous memory blocks. Random access in $O(1)$, insertion/deletion at arbitrary indices in $O(N)$.
- Linked Lists: Nodes containing value and pointer to next node. $O(1)$ insertion/deletion at known position, $O(N)$ search.
- Stacks & Queues: Stacks follow LIFO (Last-In First-Out) via push/pop. Queues follow FIFO (First-In First-Out) via enqueue/dequeue. Useful for BFS/DFS graph traversals.
- Hash Tables: Key-value stores utilizing hash functions. Average $O(1)$ lookup, insertion, and deletion. Collisions handled via Chaining or Open Addressing.
- Trees & Graphs: Binary Trees, Binary Search Trees (BST), AVL Trees, Red-Black Trees. Graph representations: Adjacency Matrix vs Adjacency List. Dijkstra's Algorithm for shortest paths ($O((V+E)\\log V)$ with Min-Heap).
`;

export const SAMPLE_STUDY_DOCUMENTS: StudyDocument[] = [
  {
    id: 'sample-ml-notes',
    title: 'Machine Learning & Deep Learning Essentials',
    content: mlNotesText,
    chunks: createChunksFromText(mlNotesText),
    fileSize: '3.4 KB',
    sourceType: 'sample_note',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-dsa-notes',
    title: 'Data Structures & Algorithms Cheat Sheet',
    content: csNotesText,
    chunks: createChunksFromText(csNotesText),
    fileSize: '2.8 KB',
    sourceType: 'sample_note',
    createdAt: new Date().toISOString(),
  },
];
