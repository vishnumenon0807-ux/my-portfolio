// The featured certificate gets the large emerald tile.
export const featuredCertificate = {
  title: 'Deep Learning Specialization',
  issuer: 'DeepLearning.AI on Coursera',
  completed: '4 Dec 2026',
  blurb: 'Taught by Andrew Ng. Neural networks, CNNs, RNNs, LSTMs and Transformers in Python and TensorFlow, plus regularisation, BatchNorm and how to structure ML projects.',
  courses: [
    'Neural Networks and Deep Learning',
    'Improving Deep Neural Networks: Hyperparameter Tuning, Regularization and Optimization',
    'Structuring Machine Learning Projects',
    'Convolutional Neural Networks',
    'Sequence Models',
  ],
  links: [
    { label: 'Verify specialization', href: 'https://coursera.org/verify/specialization/FTGF3SQIIDY0' },
    { label: 'Verify Sequence Models', href: 'https://coursera.org/verify/1PRIMUPZ3XQM' },
  ],
};

// Other certificates, grouped by issuer. `span` is the tile width out of 12.
// Leave `date` out if you don't want one shown.
export const certificateGroups = [
  { issuer: 'IBM', color: 'sky', span: 5, items: [{ name: 'Introduction to Containers with Docker, Kubernetes & OpenShift', date: 'Nov 2026' }] },
  { issuer: 'Udemy', color: 'pink', span: 5, items: [{ name: 'Machine Learning A-Z', date: 'Sep 2026' }, { name: 'The Complete Full-Stack Web Development Bootcamp', date: 'Jun 2026' }] },
  { issuer: 'DeepLearning.AI', color: 'mint', span: 5, items: [{ name: 'Machine Learning in Production', date: 'Nov 2026' }] },
  { issuer: 'MongoDB', color: 'sun', span: 7, items: [{ name: 'Building RAG Apps' }, { name: 'AI-Powered Search with Vector Search' }, { name: 'Aggregation Fundamentals' }] },
];
