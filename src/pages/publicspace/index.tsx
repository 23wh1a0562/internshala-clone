import React, { useEffect, useState,useRef } from "react";

import axios from "axios";

import { useSelector } from "react-redux";

import { selectuser } from "@/Feature/Userslice";

import { toast } from "react-toastify";

import { useRouter } from "next/router";



const PublicSpace = () => {

  const router = useRouter();

  const user = useSelector(selectuser);



  // Check if admin is logged in

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);



  useEffect(() => {

    const checkAdminStatus = () => {

      const adminStatus = localStorage.getItem("adminLoggedIn");

      setIsAdminLoggedIn(adminStatus === "true");

    };



    checkAdminStatus();

    

    // Listen for storage changes (in case admin logs out in another tab)

    const handleStorageChange = () => {

      checkAdminStatus();

    };

    

    window.addEventListener('storage', handleStorageChange);

    

    return () => {

      window.removeEventListener('storage', handleStorageChange);

    };

  }, []);



  // Check if user can interact (either logged in user or admin)

  const canInteract = user || isAdminLoggedIn;



  console.log("=== PUBLIC SPACE USER STATE ===");

  console.log("Current user from Redux:", user);

  console.log("User email:", user?.email);

  console.log("User name:", user?.name);

  console.log("User photo:", user?.photo);



  const [posts, setPosts] = useState<any[]>([]);

  const [caption, setCaption] = useState("");

  const [mediaFile, setMediaFile] = useState<any>(null);

  const [mediaType, setMediaType] = useState("image");

  const [commentText, setCommentText] = useState<{[key:string]: string}>({});

  const [mediaUrl, setMediaUrl] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [users, setUsers] = useState<any[]>([]);

  const [showShare, setShowShare] = useState(false);

  const [selectedPost, setSelectedPost] = useState("");

  const [friends,setFriends] = useState<any[]>([]);

  const [unreadCounts, setUnreadCounts] = useState<{[key: string]: number}>({});



  console.log("=== FRIEND SYSTEM DEBUG ===");

  console.log("Current user:", user?.email);

  console.log("All users:", users);

  console.log("Current friends:", friends);

  console.log("People you may know filter:", users.filter((u) => u.email !== user?.email && !friends.some((f) => f.email === u.email)));

  console.log("Unread counts:", unreadCounts);



  // FETCH POSTS

  useEffect(() => {



    const fetchPosts = async () => {

      try {

        const res = await axios.get("http://localhost:5000/api/posts");

        setPosts(res.data);

      } catch (error) {

        console.log(error);

      }

    };



    fetchPosts();



  }, []);

  useEffect(() => {



  const fetchUsers = async () => {



  const res = await axios.get("http://localhost:5000/api/users");



  setUsers(res.data);



  // Get current user's friends from the updated users array

  const currentUser = res.data.find((u:any) => u.email === user?.email);

  const userFriends = currentUser?.friends || [];

  

  // Get friend objects from users array

  const myFriends = res.data.filter((u:any) => 

    userFriends.includes(u.email)

  );



  setFriends(myFriends);

  

  console.log("=== FRIENDS UPDATE ===");

  console.log("Current user:", user?.email);

  console.log("User friends from DB:", userFriends);

  console.log("Friend objects found:", myFriends);



};



fetchUsers();



}, [user]);



  // FETCH UNREAD MESSAGE COUNTS

  useEffect(() => {

    const fetchUnreadCounts = async () => {

      if (!user?.email) {

        console.log("=== UNREAD COUNTS: No user email, skipping fetch");

        return;

      }

      

      try {

        console.log("=== UNREAD COUNTS: Fetching for user:", user.email);

        const res = await axios.get(`http://localhost:5000/api/chat/unread/${user.email}`);

        console.log("=== UNREAD COUNTS: API response:", res.data);

        setUnreadCounts(res.data);

        console.log("=== UNREAD COUNTS: State updated:", res.data);

      } catch (error) {

        console.error("=== UNREAD COUNTS: Error fetching:", error);

      }

    };



    fetchUnreadCounts();

    

    // No automatic refresh - only fetch on page load

  }, [user]);



  // Mark messages as read when opening chat

  const markMessagesAsRead = async (friendEmail: string) => {

    if (!user?.email) return;

    

    try {

      await axios.post(`http://localhost:5000/api/chat/read/${user.email}/${friendEmail}`);

      console.log("=== MESSAGES MARKED AS READ ===");

      console.log("Chat with:", friendEmail);

      

      // No automatic refresh - just mark as read

    } catch (error) {

      console.error("Error marking messages as read:", error);

    }

  };



  // Unfriend function

  const handleUnfriend = async (friendEmail: string) => {

    if (!user?.email) return;

    

    if (!confirm(`Are you sure you want to remove ${friends.find(f => f.email === friendEmail)?.name} as a friend?`)) {

      return;

    }



    try {

      await axios.post("http://localhost:5000/api/friends/remove", {

        userEmail: user.email,

        friendEmail: friendEmail

      });



      // Remove friend from local state

      setFriends(friends.filter((f: any) => f.email !== friendEmail));

      

      // Update users state to reflect friendship removal

      setUsers(users.map((u: any) => 

        u.email === user.email 

          ? { ...u, friends: (u.friends || []).filter((f: string) => f !== friendEmail) }

          : u.email === friendEmail 

            ? { ...u, friends: (u.friends || []).filter((f: string) => f !== user.email) }

            : u

      ));



      toast.success("Friend removed successfully");

    } catch (error) {

      console.error("Error removing friend:", error);

      toast.error("Failed to remove friend");

    }

  };



  // CREATE POST

  const handleCreatePost = async () => {



  if (!user) {

    toast.error("Please login first");

    return;

  }



  // Check posting limits based on friend count

  const friendCount = friends.length;

  const postingLimit = getPostingLimit(friendCount);

  

  if (postingLimit === 0) {

    toast.error("You need at least 1 friend to post! Add friends to unlock posting.");

    return;

  }



  // Check daily posting limit

  const today = new Date().toDateString();

  const userTodayPosts = posts.filter(post => 

    post.userEmail === user.email && 

    new Date(post.createdAt).toDateString() === today

  );



  if (userTodayPosts.length >= postingLimit) {

    toast.error(`You've reached your daily posting limit of ${postingLimit} posts. Add more friends to unlock unlimited posting!`);

    return;

  }



  try {



    const formData = new FormData();



    formData.append("userEmail", user.email);

    formData.append("userName", user.name);

    formData.append("userPhoto", user.photo);

    formData.append("caption", caption);

    formData.append("mediaType", mediaType);

    formData.append("friendCount", friendCount.toString());



    if (mediaUrl) {

      formData.append("media", mediaUrl);

    }



    const res = await axios.post(

      "http://localhost:5000/api/posts",

      formData

    );



    setPosts((prev:any[]) => [res.data, ...prev]);



    setCaption("");

    setMediaUrl(null);

    setMediaType("image");



    if (fileInputRef.current) {

      fileInputRef.current.value = "";

    }



    const remainingPosts = postingLimit - (userTodayPosts.length + 1);

    const limitMessage = getLimitMessage(friendCount, remainingPosts);

    toast.success(`Post created successfully! ${limitMessage}`);



  } catch (error) {

    console.log(error);

    toast.error("Failed to create post");

  }



};



// Helper function to get posting limit based on friend count

const getPostingLimit = (friendCount: number): number => {

  if (friendCount === 0) return 0;

  if (friendCount === 1) return 1;

  if (friendCount === 2) return 2;

  if (friendCount > 10) return Infinity;

  return Math.floor(friendCount / 2); // 3-5 friends: 1-2 posts, 6-10 friends: 3-5 posts

};



// Helper function to get user-friendly limit message

const getLimitMessage = (friendCount: number, remainingPosts: number): string => {

  if (friendCount === 0) return "";

  if (friendCount === 1) return remainingPosts === 0 ? "Daily limit reached" : `1 post per day allowed`;

  if (friendCount === 2) return remainingPosts === 0 ? "Daily limit reached" : `2 posts per day allowed`;

  if (friendCount > 10) return "Unlimited posting unlocked!";

  return `${Math.floor(friendCount / 2)} posts per day allowed`;

};



  const handleDelete = async (postId:string) => {



  try {



    await axios.delete(`http://localhost:5000/api/posts/${postId}`);



    setPosts(posts.filter((p)=>p._id !== postId));



    toast.success("Post deleted");



  } catch(error){

    console.log(error);

  }



};



  // LIKE POST

  const handleLike = async (postId: string) => {



  if (!canInteract) {

    toast.error("Please login first");

    return;

  }



  try {



    const res = await axios.put(

      `http://localhost:5000/api/posts/${postId}/like`,

      { userEmail: user?.email || "admin@admin.com" } // Use admin email if no user

    );



    setPosts((prev:any[]) =>

      prev.map((post) =>

        post._id === postId ? res.data : post

      )

    );



  } catch (error) {

    console.log(error);

  }



};

const handleAddFriend = async (friendEmail: string) => {



  try {



    await axios.post(

      "http://localhost:5000/api/friends/add",

      {

        userEmail: user?.email,

        friendEmail: friendEmail

      }

    );



    const addedUser = users.find((u) => u.email === friendEmail);



    if (addedUser) {

      setFriends([...friends, addedUser]);

      

      // Update the user's friends list to reflect the friendship

      setUsers(users.map(u => 

        u.email === user?.email 

          ? { ...u, friends: [...(u.friends || []), friendEmail] }

          : u.email === friendEmail 

            ? { ...u, friends: [...(u.friends || []), user?.email] }

            : u

      ));

    }



    toast.success(`${addedUser?.name} added as friend!`);



  } catch (error) {



    console.log(error);

    toast.error("Failed to add friend");



  }



};

  const handleComment = async (postId: string) => {



  if (!user) return;



  try {



    const text = commentText[postId];

    if (!text) return;



    const res = await axios.put(

      `http://localhost:5000/api/posts/${postId}/comment`,

      {

        userEmail: user.email,

        userName: user.name,

        text

      }

    );



    setPosts((prev) =>

      prev.map((post) => post._id === postId ? res.data : post)

    );



    setCommentText((prev) => ({ ...prev, [postId]: "" }));



  } catch (error) {

    console.log(error);

  }



};

const fetchPosts = async () => {

  try {

    const res = await axios.get("http://localhost:5000/api/posts");

    setPosts(res.data);

  } catch (error) {

    console.log(error);

  }

};

const handleShare = async (postId: string) => {



  try {



    await axios.put(

      `http://localhost:5000/api/posts/${postId}/share`

    );



    fetchPosts();



  } catch (error) {



    console.log(error);



  }



};

const shareWithFriend = async (friendEmail: string) => {



  console.log("=== SHARING POST DEBUG ===");

  console.log("Selected post ID:", selectedPost);

  console.log("Friend email to share with:", friendEmail);

  console.log("Current user:", user?.email);



  try {



    const response = await axios.put(

      `http://localhost:5000/api/posts/${selectedPost}/share`,

      { friendEmail }

    );



    console.log("Share API response:", response.data);



    const friend = friends.find(f => f.email === friendEmail);

    toast.success(`Post shared to ${friend?.name || friendEmail}!`);



    setShowShare(false);



    fetchPosts();



  } catch (error) {

    console.error("Share error:", error);

    toast.error("Failed to share post");

  }



};

return (

  <div className="max-w-screen-xl mx-auto py-10 px-6 flex gap-10 items-start">



  {/* LEFT SIDE — PUBLIC SPACE */}

  <div className="w-[70%]">



    <h1 className="text-3xl font-bold mb-8">

      Public Space

    </h1>



    {/* CREATE POST */}



    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8">



      {/* POSTING STATUS INDICATOR */}

      {user && (

        <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">

          <div className="flex items-center justify-between">

            <div className="flex items-center space-x-2">

              <div className={`w-3 h-3 rounded-full ${friends.length === 0 ? 'bg-red-500' : friends.length <= 2 ? 'bg-yellow-500' : friends.length <= 10 ? 'bg-blue-500' : 'bg-green-500'}`}></div>

              <span className="text-sm font-medium">

                {friends.length === 0 && "No friends - Cannot post"}

                {friends.length === 1 && "1 friend - 1 post per day"}

                {friends.length === 2 && "2 friends - 2 posts per day"}

                {friends.length > 2 && friends.length <= 10 && `${friends.length} friends - ${Math.floor(friends.length / 2)} posts per day`}

                {friends.length > 10 && `${friends.length} friends - Unlimited posting`}

              </span>

            </div>

            <div className="text-sm text-gray-600">

              {(() => {

                const today = new Date().toDateString();

                const userTodayPosts = posts.filter(post => 

                  post.userEmail === user.email && 

                  new Date(post.createdAt).toDateString() === today

                );

                const postingLimit = getPostingLimit(friends.length);

                const remaining = postingLimit === Infinity ? '∞' : Math.max(0, postingLimit - userTodayPosts.length);

                

                return (

                  <span className="font-medium">

                    {postingLimit === 0 ? '0 posts today' : 

                     postingLimit === Infinity ? 'Unlimited' : 

                     `${remaining}/${postingLimit} posts remaining today`}

                  </span>

                );

              })()}

            </div>

          </div>

        </div>

      )}



      <textarea

        value={caption}

        onChange={(e) => setCaption(e.target.value)}

        placeholder="Write something..."

        className="w-full border p-3 rounded text-black mb-4"

        disabled={!user || friends.length === 0}

      />



      <input

        ref={fileInputRef}

        type="file"

        accept="image/*,video/*"

        onChange={(e: any) => setMediaUrl(e.target.files[0])}

        className="w-full border p-3 rounded text-black mb-4"

        disabled={!user || friends.length === 0}

      />



      <select

        value={mediaType}

        onChange={(e) => setMediaType(e.target.value)}

        className="w-full border p-3 rounded text-black mb-4"

        disabled={!user || friends.length === 0}

      >

        <option value="image">Image</option>

        <option value="video">Video</option>

      </select>



      <button

        onClick={handleCreatePost}

        disabled={!user || friends.length === 0}

        className={`px-6 py-2 rounded font-medium transition-colors ${

          !user || friends.length === 0

            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'

            : 'bg-blue-600 text-white hover:bg-blue-700'

        }`}

      >

        {!user ? "Login to post" : 

         friends.length === 0 ? "Add friends to unlock posting" : 

         "Post"}

      </button>



      {!user && (

        <p className="text-sm text-gray-500 mt-2">

          Please login to post content

        </p>

      )}



      {user && friends.length === 0 && (

        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">

          <p className="text-sm text-yellow-800">

            <strong>Posting Locked:</strong> You need at least 1 friend to post content. 

            Add friends from the "People you may know" section to unlock posting!

          </p>

        </div>

      )}



    </div>



    {/* POSTS FEED */}



    <div className="space-y-8">



      {posts.map((post: any) => (



        <div

          key={post._id}

          className="bg-white p-6 rounded-xl shadow-md border border-gray-100"

        >



          {/* USER HEADER */}


<div className="flex items-center gap-3 mb-4">



{post.userPhoto ? (
<img
src={post.userPhoto.startsWith('http') ? post.userPhoto : `http://localhost:5000${post.userPhoto}`}
className="w-10 h-10 rounded-full object-cover"
onError={(e) => {
e.currentTarget.src = "";
e.currentTarget.style.display = "none";
}}
/>
) : (
<div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
{post.userName?.charAt(0) || "U"}
</div>
)}



<div>
<p className="font-semibold">{post.userName}</p>

              <p className="text-sm text-gray-500">

                {new Date(post.createdAt).toLocaleString()}

              </p>

            </div>



          </div>



          {/* CAPTION */}



          <p className="mb-4 text-gray-700">

            {post.caption}

          </p>



          {/* IMAGE */}



          {post.mediaType === "image" && post.mediaUrl && (

            <img

              src={`http://localhost:5000${post.mediaUrl}`}

              className="w-full max-h-[650px] object-contain rounded mb-4"

            />

          )}



          {/* VIDEO */}



          {post.mediaType === "video" && post.mediaUrl && (

            <video

              controls

              className="w-full max-h-[650px] rounded mb-4"

            >

              <source

                src={`http://localhost:5000${post.mediaUrl}`}

                type="video/mp4"

              />

            </video>

          )}



          {/* ACTION BUTTONS */}



          <div className="flex gap-3 mb-4">



            <button

              onClick={() => handleLike(post._id)}

              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"

            >

              Like ({post.likes.length})

            </button>



            <button

              onClick={() => {

                setSelectedPost(post._id);

                setShowShare(true);

              }}

              className="bg-green-500 text-white px-3 py-1 rounded"

            >

              Share ({post.shares})

            </button>



            <button

              onClick={() => handleDelete(post._id)}

              className={`px-3 py-1 rounded hover:opacity-90 ${

                post.userEmail === user?.email 

                  ? "bg-red-500 text-white hover:bg-red-600" 

                  : "bg-gray-300 text-gray-500 cursor-not-allowed"

              }`}

              disabled={post.userEmail !== user?.email}

              title={post.userEmail === user?.email ? "Delete your post" : "Only post author can delete"}

            >

              Delete

            </button>



          </div>



          {/* COMMENT INPUT */}



          <div className="flex gap-2 mb-3">



            <input

              type="text"

              placeholder="Write a comment..."

              value={commentText[post._id] || ""}

              onChange={(e) =>

                setCommentText({

                  ...commentText,

                  [post._id]: e.target.value

                })

              }

              className="border px-3 py-2 rounded w-full text-sm"

            />



            <button

              onClick={() => handleComment(post._id)}

              className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"

            >

              Comment

            </button>



          </div>



          {/* COMMENTS LIST */}



          <div className="space-y-2">



            {post.comments?.map((c:any,index:number)=>(

              <div key={index} className="text-sm bg-gray-100 p-2 rounded">

                <b>{c.userName}</b> : {c.text}

              </div>

            ))}



          </div>



        </div>



      ))}



    </div>



  </div>



  {/* RIGHT SIDE — FRIENDS & SUGGESTIONS */}

  <div className="w-[35%] space-y-6">



    {/* PEOPLE YOU MAY KNOW */}



    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">



      <h2 className="text-lg font-semibold mb-4">

        People you may know

      </h2>



      <div className="space-y-4">



        {users

          .filter((u) => u.email !== user?.email)

          .filter((u) => !friends.some((f) => f.email === u.email))

          .length === 0 ? (

          <div className="text-center py-6">

            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">

              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />

              </svg>

            </div>

            <p className="text-gray-500 text-sm">

              No new people to discover

            </p>

            <p className="text-gray-400 text-xs mt-1">

              Everyone is already your friend!

            </p>

          </div>

        ) : (

          users

            .filter((u) => u.email !== user?.email)

            .filter((u) => !friends.some((f) => f.email === u.email))

            .map((u) => (



              <div

                key={u._id}

                className="flex items-center justify-between"

              >



                <div className="flex items-center gap-3">



                  {u.photo ? (

                    <img

                      src={u.photo.startsWith('http') ? u.photo : `http://localhost:5000${u.photo}`}

                      className="w-9 h-9 rounded-full object-cover"

                      onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                        const target = e.currentTarget;
                        target.src = '';
                        target.style.display = 'none';
                        const nextElement = target.nextElementSibling as HTMLElement;
                        if (nextElement) {
                          nextElement.style.display = 'flex';
                        }
                      }}

                    />

                  ) : (

                    <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white">

                      {u.name?.charAt(0)}

                    </div>

                  )}



                  <p className="text-sm font-medium">

                    {u.name}

                  </p>



                </div>



                <button

                  onClick={() => handleAddFriend(u.email)}

                  className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"

                >

                  Add

                </button>



              </div>



            ))

        )}



      </div>

    </div>



    {/* FRIENDS LIST */}



    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">



      <div className="flex items-center justify-between mb-4">

        <h2 className="text-lg font-semibold">

          Friends

        </h2>

        <div className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">

          {friends.length}

        </div>

      </div>



      {friends.length === 0 ? (

        <p className="text-gray-500 text-sm">

          You have 0 friends

        </p>

      ) : (

        <div className="space-y-4">

          {friends.map((f) => {

            // Get real unread message count for this friend

            const unreadCount = unreadCounts[f.email] || 0;



            console.log("=== FRIEND UNREAD DEBUG ===");

            console.log("Friend email:", f.email);

            console.log("Unread count for friend:", unreadCount);

            console.log("Unread counts object:", unreadCounts);



            return (
              <div
                key={f._id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors relative"
              >
                {f.photo ? (
                  <img
                    src={f.photo.startsWith('http') ? f.photo : `http://localhost:5000${f.photo}`}
                    className="w-10 h-10 rounded-full object-cover"
                    onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                      const target = e.currentTarget;
                      target.src = '';
                      target.style.display = 'none';
                      const nextElement = target.nextElementSibling as HTMLElement;
                      if (nextElement) {
                        nextElement.style.display = 'flex';
                      }
                    }}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white">
                    {f.name?.charAt(0)}
                  </div>
                )}
                <div 
                  className="flex-1 cursor-pointer"
                  onClick={async () => {
                    // Mark messages as read before navigating to chat
                    await markMessagesAsRead(f.email);
                    router.push(`/chat/${f.email}`);
                  }}
                >
                  <p className="text-sm font-medium">
                    {f.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    Click to chat
                  </p>
                </div>
                {/* Unfriend button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUnfriend(f.email);
                  }}
                  className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition-colors"
                >
                  Unfriend
                </button>
                {/* WhatsApp-style unread message indicator - only show when > 0 */}
                {unreadCount > 0 && (
                  <div className="absolute top-1 right-1 bg-green-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {unreadCount}
                  </div>
                )}
              </div>
            );
          })}

        </div>

      )}



    </div>



  </div>



  {/* SHARE MODAL */}

  {showShare && (

    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

      <div className="bg-white rounded-2xl w-[500px] max-h-[80vh] overflow-hidden shadow-2xl">



        {/* Header */}

        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">

          <h2 className="text-xl font-bold mb-2">

            Share with Friends

          </h2>

          <p className="text-sm opacity-90">

            Choose friends to share this post with

          </p>

        </div>



        {/* Friends List */}

        <div className="p-6 max-h-[400px] overflow-y-auto">

          {friends.length === 0 ? (

            <div className="text-center py-8">

              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">

                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />

                </svg>

              </div>

              <p className="text-gray-500 text-sm">

                You have no friends to share with

              </p>

              <p className="text-gray-400 text-xs mt-2">

                Add friends first to share posts

              </p>

            </div>

          ) : (

            <div className="space-y-3">

              {friends.map((f: any) => (

                <div

                  key={f.email}

                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer group"

                  onClick={() => {

                    shareWithFriend(f.email);

                    router.push(`/chat/${f.email}`);

                  }}

                >

                  <div className="flex items-center gap-4">

                    {/* Friend info without avatar to avoid duplication */}
                    <div>
                      <div className="font-medium text-gray-900">
                        {f.name}
                      </div>
                      <p className="text-xs text-gray-500">
                        {f.email}
                      </p>
                    </div>

                  </div>

                  <div className="flex items-center gap-2">

                    <button

                      onClick={(e) => {

                        e.stopPropagation();

                        shareWithFriend(f.email);

                      }}

                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors flex items-center gap-2 group-hover:shadow-lg"

                    >

                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />

                      </svg>

                      Share

                    </button>

                    <button

                      onClick={(e) => {

                        e.stopPropagation();

                        router.push(`/chat/${f.email}`);

                      }}

                      className="bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm hover:bg-gray-300 transition-colors"

                    >

                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />

                      </svg>

                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>



        {/* Footer */}

        <div className="border-t p-4 bg-gray-50">

          <button

            onClick={() => setShowShare(false)}

            className="w-full py-3 text-gray-600 hover:text-gray-800 transition-colors font-medium"

          >

            Cancel

          </button>

        </div>



      </div>

    </div>

  )}



</div>



);



};



export default PublicSpace;