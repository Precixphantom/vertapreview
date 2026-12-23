import Intro from './Intro.jsx';
import Questions from './Questions.jsx';
import CloseCall from './CloseCall.jsx';
import Result from './Result.jsx';

export default [
  { path: '/start', Page: Intro },
  { path: '/assessment', Page: Questions },
  { path: '/choose', Page: CloseCall },
  { path: '/result', Page: Result },
];