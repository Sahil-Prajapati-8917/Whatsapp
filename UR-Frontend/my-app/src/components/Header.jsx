import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useSWR from "swr";
import { CiUser } from "react-icons/ci";
import { IoIosLogOut } from "react-icons/io";
import { HiOutlineMenuAlt2 } from "react-icons/hi"; // Import hamburger icon
import fetcher from "../utils/fetcher";

const Header = ({ toggleSidebar }) => {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const { data: userData, error } = useSWR(
        token ? `${import.meta.env.VITE_API_URL}/api/auth/profile` : null,
        fetcher
    );

    const username = userData?.user?.username || "Guest";

    useEffect(() => {
        if (error) {
            console.error("Error fetching profile:", error);
        }

        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [error]);

    const handleLogout = () => {
        localStorage.removeItem("token");
         window.location.href = "/";
        
    };

    return (
        <header className="flex w-full mb-5 justify-between md:justify-end items-center bg-white pr-4 md:px-8 py-4 border-b border-gray-300 fixed top-0 z-40">
            <div className="md:hidden">
                <button onClick={toggleSidebar} className="bg-transparent text-black focus:outline-none">
                    <HiOutlineMenuAlt2 size={24} />
                </button>
            </div>
            <div className="text-black mr-auto md:text-xl text-sm font-medium flex ">
                    <img src="https://www.urbanrise.in/wp-content/uploads/2024/10/new_logo" alt="logo"/>
                    Whatsapp Bulk
                </div>
            <div ref={dropdownRef} className="relative">
                {/* Trigger */}
                <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => setOpen(!open)}
                >
                    <span className="font-semibold text-lg text-black">{username}</span>
                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                        <span className="text-black">👤</span>
                    </div>
                </div>
                
                {/* Dropdown with animation */}
                <div
                    className={`absolute top-14 right-0 w-44 bg-white shadow-lg rounded-md border border-gray-200 transform transition-all duration-200 origin-top-right ${open
                        ? "opacity-100 scale-100 visible"
                        : "opacity-0 scale-95 invisible"
                        }`}
                >
                    <ul className="flex flex-col text-black">
                        <li
                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                                setOpen(false);
                                navigate("/profile");
                            }}
                        >
                            <CiUser size={18} /> Profile
                        </li>
                        <li
                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={handleLogout}
                        >
                            <IoIosLogOut size={18} /> Logout
                        </li>
                    </ul>
                </div>
            </div>
        </header>
    );
};

export default Header;
