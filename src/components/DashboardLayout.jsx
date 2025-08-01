import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

import {
  FiHome,
  FiUsers,
  FiSettings,
  FiMenu,
  FiChevronLeft,
  FiUser,
} from "react-icons/fi";
import { Box2, Coin1, Logout } from "iconsax-react";
import { useAuthState } from "../context/AuthContext";
import { Modal } from "antd";
import { useFormatCurrency } from "../hooks/useFormatCurrency";
import { useGetSecondaryWallet } from "../hooks/useTransfer";

function DashboardLayout() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { logout } = useAuthState();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { secondaryWalletBalance, isLoading: loadingSecondaryWallet } =
    useGetSecondaryWallet();

  const handleLogout = () => {
    setIsModalVisible(true);
  };

  const confirmLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getPageTitle = () => {
    if (location.pathname.startsWith("/dashboard")) return "Dashboard";
    if (location.pathname.startsWith("/users")) return "Users";
    if (location.pathname.startsWith("/bets")) return "Bets";
    if (location.pathname.startsWith("/transactions")) return "Transactions";
    if (location.pathname.startsWith("/settings")) return "Settings";
    return "Dashboard";
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div
        className={`bg-white text-white transition-all duration-300 border-r border-gray-100 ease-in-out ${
          sidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div className="flex items-center justify-between p-4 mr-4">
          {sidebarOpen ? (
            <img src="./dash.png" className="h-10 w-auto" />
          ) : (
            <h5 className="text-base font"></h5>
          )}
          <div onClick={toggleSidebar} className="p-1 hover:cursor-pointer">
            {sidebarOpen ? (
              <FiChevronLeft size={20} color="#000" />
            ) : (
              <FiMenu size={20} color="#000" />
            )}
          </div>
        </div>

        <nav className="mt-6">
          <ul>
            <SidebarItem
              icon={<FiHome size={20} />}
              text="Dashboard"
              to="/dashboard"
              sidebarOpen={sidebarOpen}
              currentPath={location.pathname}
            />
            <SidebarItem
              icon={<FiUsers size={20} />}
              text="Users"
              to="/users"
              sidebarOpen={sidebarOpen}
              currentPath={location.pathname}
            />{" "}
            <SidebarItem
              icon={<Box2 size="20" color="#000" />}
              text="Bets"
              to="/bets"
              sidebarOpen={sidebarOpen}
              currentPath={location.pathname}
            />
            <SidebarItem
              icon={<Coin1 size="20" color="#000" />}
              text="Transactions"
              to="/transactions"
              sidebarOpen={sidebarOpen}
              currentPath={location.pathname}
            />
            <SidebarItem
              icon={<FiSettings size={20} />}
              text="Settings"
              to="/settings"
              sidebarOpen={sidebarOpen}
              currentPath={location.pathname}
            />
          </ul>
        </nav>
      </div>
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <header className="bg-white shadow-sm z-10">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center">
              <h2 className="text-lg font-semibold text-gray-800">
                {getPageTitle()}
              </h2>
            </div>

            <div className="flex items-center space-x-6">
              {/* Wallet display */}
              <div className="text-sm text-gray-700 bg-gray-100 px-4 py-2 rounded-full">
                {useFormatCurrency(
                  secondaryWalletBalance?.wallet?.balance ?? 0
                )}
              </div>

              {/* Logout section */}
              <div
                onClick={handleLogout}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <Logout size="20" color="#3bc1e7" />
                </div>
                <span className="text-sm font-medium text-gray-700">
                  Logout
                </span>
              </div>
            </div>
          </div>
        </header>
        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6 bg-white">
          <Outlet />
        </main>{" "}
        <footer className="bg-white py-4 px-6 border-t border-white">
          <div className="text-center text-sm text-gray-700">
            {`GongaMali © ${new Date().getFullYear()} KL LIMITED. All rights reserved.`}
          </div>
        </footer>
      </div>{" "}
      {/* Logout Confirmation Modal */}
      <Modal
        title="Confirm Logout"
        open={isModalVisible}
        onOk={confirmLogout}
        onCancel={() => setIsModalVisible(false)}
        okText="Yes, Logout"
        cancelText="Cancel"
      >
        <p>Are you sure you want to logout?</p>
      </Modal>
    </div>
  );
}

function SidebarItem({ icon, text, to, sidebarOpen, currentPath }) {
  const isActive = currentPath.startsWith(to);

  return (
    <li className="px-4 py-2">
      <Link
        to={to}
        className={`flex items-center rounded-lg p-2 transition-colors duration-200 ${
          isActive
            ? "bg-[#3bc2e72f] text-[#3bc1e7]"
            : "text-gray-700 hover:bg-gray-100"
        }`}
      >
        <span
          className={`mr-3 ${isActive ? "text-[#3bc1e7]" : "text-gray-600"}`}
        >
          {icon}
        </span>
        {sidebarOpen && (
          <span
            className={`text-sm font-medium ${
              isActive ? "text-green-700" : "text-gray-700"
            }`}
          >
            {text}
          </span>
        )}
      </Link>
    </li>
  );
}

export default DashboardLayout;
