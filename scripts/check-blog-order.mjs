// Run: pnpm check:blogs
// Reading order is createdAt ascending. Category sections follow category.order.
import assert from 'node:assert/strict';
import {
  blogMatchesQuery,
  categoryIdOf,
  compareReadingOrder,
  groupBlogsByCategory,
  normalizeBlog,
  readingNeighbors,
} from '../lib/blog-reading-order.ts';


const categories = [
  {
    id: 'react',
    name: 'React',
    slug: 'react',
    tone: 'iris',
    description: 'UI',
    order: 1,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'node',
    name: 'Node.js',
    slug: 'nodejs',
    tone: 'iris',
    description: 'Runtime',
    order: 4,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'js',
    name: 'Javascript',
    slug: 'javascript',
    tone: 'warn',
    description: 'Language',
    order: 3,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'backend',
    name: 'Backend',
    slug: 'backend',
    tone: 'signal',
    description: 'Servers',
    order: 2,
    createdAt: '',
    updatedAt: '',
  },
];

const post = (slug, category, createdAt, title = slug) => ({
  slug,
  category,
  createdAt,
  title,
  id: slug,
  excerpt: '',
  content: '',
  coverImage: '',
  author: '',
  isPublished: true,
  status: 'PUBLISHED',
  updatedAt: createdAt,
});

const posts = [
  post('node-c', 'node', '2026-03-01T00:00:00.000Z', 'Node third'),
  post('node-a', 'node', '2026-01-01T00:00:00.000Z', 'Node first'),
  post('react-b', 'react', '2026-02-01T00:00:00.000Z', 'React second'),
  post('node-b', 'node', '2026-02-01T00:00:00.000Z', 'Node second'),
  post('js-a', 'js', '2026-01-15T00:00:00.000Z', 'JS first'),
  post('tie-b', 'js', '2026-01-15T00:00:00.000Z', 'JS tie b'),
  post('tie-a', 'js', '2026-01-15T00:00:00.000Z', 'JS tie a'),
  post('unknown', 'missing', '2026-01-01T00:00:00.000Z', 'Loose'),
];

assert.ok(compareReadingOrder(posts[2], posts[0]) < 0);

const groups = groupBlogsByCategory(posts, categories);
assert.deepEqual(
  groups.map((group) => group.category?.name ?? group.id),
  ['React', 'Javascript', 'Node.js', 'missing']
);
assert.deepEqual(
  groups.find((group) => group.id === 'node').posts.map((item) => item.slug),
  ['node-a', 'node-b', 'node-c']
);
assert.deepEqual(
  groups.find((group) => group.id === 'js').posts.map((item) => item.slug),
  ['js-a', 'tie-a', 'tie-b']
);
assert.equal(
  groups.some((group) => group.id === 'backend'),
  false
);

const node = posts.filter((item) => item.category === 'node');
assert.deepEqual(readingNeighbors(node, node[1]), {
  previous: null,
  next: { slug: 'node-b', title: 'Node second' },
});
assert.deepEqual(readingNeighbors(posts, posts[3]), {
  previous: { slug: 'node-a', title: 'Node first' },
  next: { slug: 'node-c', title: 'Node third' },
});
assert.deepEqual(readingNeighbors(posts, posts[0]).next, null);
assert.deepEqual(readingNeighbors(posts, { slug: 'nope', category: 'node' }), {
  previous: null,
  next: null,
});
assert.deepEqual(
  readingNeighbors(posts, { slug: 'node-a', category: '' }),
  { previous: null, next: null }
);

assert.equal(categoryIdOf('react'), 'react');
assert.equal(categoryIdOf({ id: 'node', name: 'Node.js' }), 'node');
assert.equal(categoryIdOf({ _id: 'js' }), 'js');
assert.equal(categoryIdOf(null), '');

const normalized = normalizeBlog({
  ...post('populated', { id: 'node', name: 'Node.js' }, '2026-01-01T00:00:00.000Z'),
});
assert.equal(normalized.category, 'node');

assert.equal(blogMatchesQuery({ title: 'Event Loop', excerpt: '' }, 'loop'), true);
assert.equal(blogMatchesQuery({ title: 'Event Loop', excerpt: 'timers' }, 'timers'), true);
assert.equal(blogMatchesQuery({ title: 'Event Loop', excerpt: '' }, 'react'), false);
assert.equal(blogMatchesQuery({ title: 'Event Loop', excerpt: '' }, '  '), true);

console.log('blogs: ok');
