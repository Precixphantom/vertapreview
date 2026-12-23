import CourseList from './CourseList.jsx';
import CourseDetail from './CourseDetail.jsx';
import Terms from '../legal/Terms.jsx';
import Privacy from '../legal/Privacy.jsx';

export default [
  { path: '/courses', Page: CourseList },
  { path: '/courses/:id', Page: CourseDetail },
  { path: '/terms', Page: Terms },
  { path: '/privacy', Page: Privacy },
];