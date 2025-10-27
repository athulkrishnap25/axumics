import { NavLink } from 'react-router-dom';
function Sidebar() {
  const navLinkClasses = ({ isActive }) =>
    isActive
      ? 'block px-4 py-2 rounded-md bg-gray-700 text-white'
      : 'block px-4 py-2 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white';

  return (
    <div className="flex flex-col w-64 h-screen px-4 py-8 bg-gray-800">
      <h2 className="text-3xl font-semibold text-white">
        auxmics
      </h2>

      <nav className="mt-10 space-y-2">
        <NavLink to="/" className={navLinkClasses} end>
          Dashboard
        </NavLink>
        <NavLink to="/customers" className={navLinkClasses}>
          Customers
        </NavLink>
        {/* ADD THIS LINE */}
        <NavLink to="/projects" className={navLinkClasses}>
          Projects
        </NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;