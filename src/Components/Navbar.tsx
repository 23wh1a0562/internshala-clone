import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { toast } from "react-toastify";
import { useSelector, useDispatch } from "react-redux";
import { selectuser, login, logout } from "@/Feature/Userslice";
import { useRouter } from "next/router";
import axios from "axios";

const Navbar = () => {
  const user = useSelector(selectuser);
  const dispatch = useDispatch();
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState("");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [currentPath, setCurrentPath] = useState("");

  // Check current path
  useEffect(() => {
    setCurrentPath(router.asPath);
  }, [router.asPath]);

  /* ---------------- SEARCH FUNCTION ---------------- */

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchTerm.trim() !== "") {
      router.push(`/search?q=${searchTerm}`);
    }
  };

  /* ---------------- ADMIN CHECK ---------------- */

  // Check admin status on component mount
  useEffect(() => {
    const checkAdmin = () => {
      if (typeof window !== 'undefined') {
        const adminStatus = localStorage.getItem("adminLoggedIn");
        setIsAdminLoggedIn(adminStatus === "true");
      }
    };
    
    checkAdmin();
  }, []); // Empty dependency array - run only once

  // Firebase functions removed to prevent automatic logout
  // Email/password login should work without Firebase interference

  return (
    <div className="relative">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">

            {/* LOGO */}
            <div className="flex-shrink-0">
              <Link href="/" className="text-xl font-bold text-blue-600">
                <img src="/logo.png" alt="logo" className="h-16" />
              </Link>
            </div>

            {/* NAV LINKS */}
            <div className="hidden md:flex items-center space-x-8">
              <Link href="/internship" className="text-gray-700 hover:text-blue-600">
                Internships
              </Link>

              <Link href="/job" className="text-gray-700 hover:text-blue-600">
                Jobs
              </Link>

              {/* SEARCH BAR */}
              <div className="flex items-center bg-gray-100 rounded-full px-4 py-2">
                <Search size={16} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search opportunities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={handleSearch}
                  className="ml-2 bg-transparent focus:outline-none text-sm w-48"
                />
              </div>
            </div>
            <Link href="/publicspace" className="text-gray-700 hover:text-blue-600">
              Public Space
            </Link>

            {/* AUTH SECTION */}
            <div className="flex items-center space-x-4">

              {/* ADMIN LOGGED IN */}
              {isAdminLoggedIn ? (
                <button
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      localStorage.removeItem("adminLoggedIn");
                    }
                    setIsAdminLoggedIn(false);
                    toast.success("Admin logged out");
                    router.push("/");
                  }}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg"
                >
                  Logout
                </button>

              ) : user ? (
                <div className="flex items-center space-x-3">
                  {/* Welcome Message */}
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-700 font-medium">
                      Welcome, {user?.name || 'User'}!
                    </span>
                  </div>

                  {/* Profile Picture - Hide on profile page */}
                  {currentPath !== '/profile' && (
                    <Link href="/profile">
                      <div className="w-8 h-8 rounded-full bg-gray-300 border-2 border-gray-200 flex items-center justify-center">
                        {user?.photo ? (
                          <img
                            src={user.photo}
                            alt="profile"
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-gray-600 text-sm font-medium">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                          </span>
                        )}
                      </div>
                    </Link>
                  )}

                  {/* Logout Button */}
                  <button
                    onClick={() => {
                      dispatch(logout());
                      toast.success("Logged out successfully");
                      router.push("/");
                    }}
                    className="px-4 py-2 text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors font-medium"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                /* NOT LOGGED IN */
                <div className="flex items-center space-x-3">

                  {/* Login Button - Main Option */}
                  <Link
                    href="/login"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Login
                  </Link>

                  {/* Small Options */}
                  <div className="flex items-center space-x-2 text-sm">
                    <Link
                      href="/adminlogin"
                      className="text-gray-600 hover:text-gray-800"
                    >
                      Admin
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
