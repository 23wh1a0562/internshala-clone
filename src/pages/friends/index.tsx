import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";
import { toast } from "react-toastify";

const FriendsPage = () => {

  const user = useSelector(selectuser);

  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {

    const fetchUsers = async () => {

      try {

        const res = await axios.get("http://localhost:5000/api/users");

        setUsers(res.data);

      } catch (error) {

        console.log(error);

      }

    };

    fetchUsers();

  }, []);

  const handleAddFriend = async (friendEmail: string) => {

    try {

      await axios.post("http://localhost:5000/api/users/add-friend", {

        userEmail: user.email,
        friendEmail: friendEmail

      });

      toast.success("Friend added successfully");

    } catch (error: any) {

      toast.error(error.response?.data?.error || "Failed to add friend");

    }

  };

  return (

    <div className="max-w-4xl mx-auto py-10 px-4">

      <h1 className="text-3xl font-bold mb-8">
        Add Friends
      </h1>

      <div className="space-y-4">

        {users
          .filter((u) => u.email !== user?.email)
          .map((u) => (

            <div
              key={u._id}
              className="flex items-center justify-between bg-white p-4 rounded shadow"
            >

              <div className="flex items-center gap-3">

                {u.photo && (
                  <img
                    src={u.photo}
                    className="w-10 h-10 rounded-full"
                  />
                )}

                <div>

                  <p className="font-semibold">
                    {u.name}
                  </p>

                  <p className="text-sm text-gray-500">
                    {u.email}
                  </p>

                </div>

              </div>

              <button
                onClick={() => handleAddFriend(u.email)}
                className="bg-blue-600 text-white px-4 py-1 rounded"
              >
                Add Friend
              </button>

            </div>

          ))}

      </div>

    </div>

  );

};

export default FriendsPage;