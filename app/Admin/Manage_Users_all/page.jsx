"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const API = "https://urbenmart-backend.onrender.com/admin_managements";

export default function User_Management() {
  const [Users, setUsers] = useState([]);
  const [Loading, setLoading] = useState(false);
  const [ShowForm, setShowForm] = useState(false);
  const [EditId, setEditId] = useState(null);
  const [Message, setMessage] = useState("");

  const [FormData, setFormData] = useState({
    user: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });

  const [Search, setSearch] = useState("");

  const Filtered_Users = Users.filter(
    (item) =>
      item.user.toLowerCase().includes(Search.toLowerCase()) ||
      item.email.toLowerCase().includes(Search.toLowerCase()) ||
      item.mobile.includes(Search),
  );

  // GET USERS
  const Get_Users = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${API}/Get_User`, {
        withCredentials: true,
      });

      setUsers(res.data.data);
      console.log(res.data.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Get_Users();
  }, []);

  // INPUT CHANGE
  const Handle_Change = (e) => {
    setFormData({
      ...FormData,
      [e.target.name]: e.target.value,
    });
  };

  // OPEN ADD FORM
  const Add_User = () => {
    setEditId(null);

    setFormData({
      user: "",
      email: "",
      mobile: "",
      password: "",
      confirmPassword: "",
      role: "user",
    });

    setShowForm(true);
    setMessage("");
  };

  // OPEN UPDATE FORM
  const Edit_User = (item) => {
    setEditId(item._id);

    setFormData({
      user: item.user,
      email: item.email,
      mobile: item.mobile,
      password: "",
      confirmPassword: "",
      role: item.role,
    });

    setShowForm(true);
    setMessage("");
  };

  // CREATE / UPDATE USER
  const Submit_User = async (e) => {
    e.preventDefault();

    try {
      if (EditId) {
        await axios.put(
          `${API}/Update_User/${EditId}`,
          {
            user: FormData.user,
            email: FormData.email,
            mobile: FormData.mobile,
            role: FormData.role,
          },
          { withCredentials: true },
        );

        setMessage("User updated successfully");
      } else {
        const signupData = {
          user: FormData.user,
          email: FormData.email,
          mobile: FormData.mobile,
          password: FormData.password,
          confirmPassword: FormData.confirmPassword,
          //   role: FormData.role,
        };
        await axios.post(
          `https://urbenmart-backend.onrender.com/auth/signup_user`,
          signupData,
          {
            withCredentials: true,
          },
        );

        setMessage("User added successfully");
      }

      setShowForm(false);
      Get_Users();
    } catch (error) {
      alert(error.response?.data?.message);
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  // DELETE USER
  const Delete_User = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      await axios.delete(`${API}/Delete_User/${id}`, {
        withCredentials: true,
      });

      setMessage("User deleted successfully");
      Get_Users();
    } catch (error) {
      setMessage(error.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* HEADER */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage all registered users and admins
          </p>
        </div>

        <button
          onClick={Add_User}
          className="rounded-lg bg-[#343a40] px-5 py-3 font-semibold text-white hover:bg-black"
        >
          + Add User
        </button>
      </div>

      {/* MESSAGE */}
      {Message && (
        <div className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
          {Message}
          <button
            onClick={() => setMessage("")}
            className="float-right font-bold"
          >
            ×
          </button>
        </div>
      )}

      {/* TOTAL USERS */}
      <div className="mb-6 rounded-xl border bg-white p-5">
        <p className="text-sm text-gray-500">Total Users</p>
        <h2 className="mt-2 text-3xl font-bold text-gray-800">
          {Users.length}
        </h2>
      </div>
      <div className="mb-5 flex items-center gap-3 rounded-lg border bg-white px-4 py-3">
        <span className="material-icons text-xl text-gray-400">search</span>

        <input
          type="text"
          placeholder="Search by name, email or mobile..."
          value={Search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-sm outline-none"
        />
      </div>
      {/* USER TABLE */}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Table Header - Desktop */}
        <div className="hidden border-b bg-gray-50 px-5 py-4 md:block">
          <h2 className="text-lg font-bold text-gray-800">User Records</h2>
          <p className="text-sm text-gray-500">
            Manage registered users and their details
          </p>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">User</th>
                <th className="px-5 py-4">Email Address</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">Password Hash</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {Loading ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-gray-500">
                    Loading users...
                  </td>
                </tr>
              ) : Users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-gray-500">
                    No users found
                  </td>
                </tr>
              ) : (
                Filtered_Users.map((item) => (
                  <tr key={item._id} className="transition hover:bg-blue-50/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                          <span className="material-icons">person</span>
                        </div>
                        <span className="font-semibold text-gray-800">
                          {item.user}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {item.email}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-700">
                          {item.mobile}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigator.clipboard.writeText(item.mobile)
                          }
                          title="Copy mobile number"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        >
                          <span className="material-icons text-lg">
                            content_copy
                          </span>
                        </button>
                      </div>
                    </td>

                    <td className="max-w-[250px] px-5 py-4">
                      <div className="flex items-center gap-2">
                        {/* <span className="material-icons text-base text-gray-400">
                          lock
                        </span> */}
                        <span className="break-all text-xs text-gray-600">
                          {item.password || "No Password"}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          item.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {item.role}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => Edit_User(item)}
                          title="Edit User"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        >
                          <span className="material-icons text-lg">edit</span>
                        </button>

                        <button
                          onClick={() => Delete_User(item._id)}
                          title="Delete User"
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        >
                          <span className="material-icons text-lg">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Layout */}
        <div className="space-y-3 bg-gray-50 p-3 md:hidden">
          {Loading ? (
            <div className="rounded-xl bg-white p-8 text-center text-gray-500">
              Loading users...
            </div>
          ) : Users.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center text-gray-500">
              No users found
            </div>
          ) : (
            Users.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                {/* User Information */}
                <div className="flex items-center gap-3 p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                    <span className="material-icons text-2xl">person</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-gray-800">
                      {item.user}
                    </h3>
                    <p className="break-all text-xs text-gray-500">
                      {item.email}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      item.role === "admin"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {item.role}
                  </span>
                </div>

                <div className="space-y-4 border-t bg-white p-4">
                  {/* Contact */}
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Mobile Number
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="material-icons text-lg text-gray-400">
                          phone
                        </span>
                        {item.mobile}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          navigator.clipboard.writeText(item.mobile)
                        }
                        className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 active:bg-blue-100"
                      >
                        <span className="material-icons text-base">
                          content_copy
                        </span>
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Password Hash
                    </p>

                    <div className="flex items-start gap-2 rounded-lg bg-gray-50 p-3">
                      <span className="material-icons text-base text-gray-400">
                        lock
                      </span>
                      <span className="break-all text-xs text-gray-600">
                        {item.password || "No Password"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 border-t bg-gray-50 p-3">
                  <button
                    onClick={() => Edit_User(item)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white active:bg-blue-700"
                  >
                    <span className="material-icons text-lg">edit</span>
                    Edit
                  </button>

                  <button
                    onClick={() => Delete_User(item._id)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 py-2.5 text-sm font-semibold text-red-600 active:bg-red-100"
                  >
                    <span className="material-icons text-lg">delete</span>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ADD / UPDATE MODAL */}
      {ShowForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                {EditId ? "Update User" : "Add New User"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="text-2xl text-gray-500"
              >
                ×
              </button>
            </div>

            <form onSubmit={Submit_User} className="space-y-4">
              <input
                type="text"
                name="user"
                placeholder="User Name"
                value={FormData.user}
                onChange={Handle_Change}
                required
                className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={FormData.email}
                onChange={Handle_Change}
                required
                className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              />

              <input
                type="tel"
                name="mobile"
                placeholder="Mobile Number"
                value={FormData.mobile}
                onChange={Handle_Change}
                required
                className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              />

              {!EditId && (
                <>
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={FormData.password}
                    onChange={Handle_Change}
                    required
                    minLength={6}
                    className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                  />

                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm Password"
                    value={FormData.confirmPassword}
                    onChange={Handle_Change}
                    required
                    className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                  />
                </>
              )}

              <select
                name="role"
                value={FormData.role}
                onChange={Handle_Change}
                className="w-full rounded-lg border bg-white p-3 outline-none focus:border-blue-500"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-full rounded-lg border py-3 text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#343a40] py-3 font-semibold text-white hover:bg-black"
                >
                  {EditId ? "Update User" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
