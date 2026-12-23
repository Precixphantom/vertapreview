import Welcome from './Welcome.jsx';
import SignUp from './SignUp.jsx';
import LogIn from './LogIn.jsx';
import Home from '../home/Home.jsx';
import Account from '../account/Account.jsx';

export default [
  { path: '/', Page: Welcome },
  { path: '/signup', Page: SignUp },
  { path: '/login', Page: LogIn },
  { path: '/home', Page: Home },
  { path: '/account', Page: Account },
];