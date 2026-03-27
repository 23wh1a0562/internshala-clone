import axios from "axios";
import { User, Lock } from "lucide-react";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { toast } from "react-toastify";

const Index = () => {

  const router = useRouter();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: any) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    if (!formData.username || !formData.password) {
      toast.error("Please fill all details");
      return;
    }

    try {

      setIsLoading(true);

      const res = await axios.post(
        "http://localhost:5000/api/adminlogin",
        formData
      );

      if (res.status === 200) {
  toast.success("Admin login successful");
  localStorage.setItem("adminLoggedIn", "true");
  router.push("/publicspace");

}
    } catch (error: any) {

      console.log(error);

      if (error.response?.status === 401) {
        toast.error("Invalid username or password");
      } else {
        toast.error("Server error");
      }

    } finally {

      setIsLoading(false);

    }

  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">

      <div className="sm:mx-auto sm:w-full sm:max-w-md">

        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          Admin Login
        </h2>

        <p className="mt-2 text-center text-sm text-gray-600">
          Access the admin dashboard to manage internships and applications
        </p>

      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">

        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">

          <form className="space-y-6" onSubmit={handleSubmit}>

            <div>

              <label className="block text-sm font-medium text-gray-700">
                Username
              </label>

              <div className="mt-1 relative">

                <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                  <User className="h-5 w-5 text-gray-400" />
                </div>

                <input
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className="block w-full text-black pl-10 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter username"
                />

              </div>

            </div>

            <div>

              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>

              <div className="mt-1 relative">

                <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>

                <input
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full text-black pl-10 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter password"
                />

              </div>

            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>

          </form>

        </div>

      </div>

    </div>
  );

};

export default Index;