'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { checkAuth, search_Category, getCategories, addCategory, updateCategory, deleteCategory } from '../../API/page';

export default function CategoryManagement() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const [formData, setFormData] = useState({
        Categories_name: '',
        Brand_Name: ''
    });

    const [editingCategory, setEditingCategory] = useState(null);
    const [editFormData, setEditFormData] = useState({
        Categories_name: '',
        Brand_Name: ''
    });

    const [deletingCategory, setDeletingCategory] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [search, setSearch] = useState("");

    // 1. Verify Authentication & Role
    const { data: authData, isLoading: authLoading, isError: authError } = useQuery({
        queryKey: ['checkAuth'],
        queryFn: checkAuth,
    });

    useEffect(() => {
        if (!authLoading && (authError || !authData?.user)) {
            router.push('/User_Profile/Login');
        }
    }, [authData, authLoading, authError, router]);

    const isAuthorized = authData?.user?.role === 'admin' || authData?.user?.role === 'super_admin';

    // 2. Query All Categories
    const { data: categoriesData, isLoading: categoriesLoading, isError: categoriesFetchError } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories,
        enabled: isAuthorized
    });


    const categoriesList = Array.isArray(categoriesData?.data)
        ? categoriesData.data
        : (categoriesData?.data?.data || []);


    const filtered_Category_Data = categoriesList.filter(category => {
        if (!search || !search.trim()) return true;
        const query = search.toLowerCase().trim();
        return (
            (category?.Categories_name && category.Categories_name.toLowerCase().includes(query)) ||
            (category?.Brand_Name && category.Brand_Name.toLowerCase().includes(query))
        );
    });

    // 3. Add Category Mutation
    const addMutation = useMutation({
        mutationFn: addCategory,
        onSuccess: (res) => {
            setMessage({ type: 'success', text: res.data?.message || 'Category created successfully!' });
            setFormData({ Categories_name: '', Brand_Name: '' });
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
        onError: (err) => {
            const errorMsg = err.response?.data?.message || err.message || 'Failed to add category';
            setMessage({ type: 'error', text: errorMsg });
        }
    });

    // 4. Update Category Mutation
    const updateMutation = useMutation({
        mutationFn: updateCategory,
        onSuccess: (res) => {
            setMessage({ type: 'success', text: res.data?.message || 'Category updated successfully!' });
            setEditingCategory(null);
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
        onError: (err) => {
            const errorMsg = err.response?.data?.message || err.message || 'Failed to update category';
            setMessage({ type: 'error', text: errorMsg });
        }
    });

    // 5. Delete Category Mutation
    const deleteMutation = useMutation({
        mutationFn: deleteCategory,
        onSuccess: (res) => {
            setMessage({ type: 'success', text: res.data?.message || 'Category deleted successfully!' });
            setDeletingCategory(null);
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
        onError: (err) => {
            const errorMsg = err.response?.data?.message || err.message || 'Failed to delete category';
            setMessage({ type: 'error', text: errorMsg });
            setDeletingCategory(null);
        }
    });

    // Handle Form Inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (message.text) setMessage({ type: '', text: '' });
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditFormData((prev) => ({ ...prev, [name]: value }));
        if (message.text) setMessage({ type: '', text: '' });
    };

    const handleAddSubmit = (e) => {
        e.preventDefault();

        const categoryName = formData.Categories_name.trim();
        const brandName = formData.Brand_Name.trim();

        if (categoryName.length < 3 || categoryName.length > 40) {
            setMessage({
                type: 'error',
                text: 'Category Name must be between 3 and 40 characters'
            });
            return;
        }

        if (brandName.length < 3 || brandName.length > 40) {
            setMessage({
                type: 'error',
                text: 'Brand Name must be between 3 and 40 characters'
            });
            return;
        }

        const isDuplicateBrand = categoriesData?.data?.some(
            (item) => item.Brand_Name?.toLowerCase() === brandName.toLowerCase()
        );

        const isDuplicateCategory = categoriesData?.data?.some(
            (item) => item.Categories_name?.toLowerCase() === categoryName.toLowerCase()
        );

        if (isDuplicateBrand) {
            setMessage({ type: 'error', text: 'Brand name already exists.' });
            return;
        }

        if (isDuplicateCategory) {
            setMessage({ type: 'error', text: 'Category name already exists.' });
            return;
        }

        addMutation.mutate({
            Categories_name: categoryName,
            Brand_Name: brandName
        });
    };

    // Handle Submit Edit
    const handleEditSubmit = (e) => {
        e.preventDefault();
        if (!editingCategory) return;

        if (editFormData.Categories_name.trim().length < 3 || editFormData.Categories_name.trim().length > 40) {
            setMessage({ type: 'error', text: 'Category Name must be between 3 and 40 characters' });
            return;
        }
        if (editFormData.Brand_Name.trim().length < 3 || editFormData.Brand_Name.trim().length > 40) {
            setMessage({ type: 'error', text: 'Brand Name must be between 3 and 40 characters' });
            return;
        }

        updateMutation.mutate({
            id: editingCategory._id,
            data: {
                Categories_name: editFormData.Categories_name.trim(),
                Brand_Name: editFormData.Brand_Name.trim()
            }
        });
    };

    // Trigger Custom Delete Confirmation Modal
    const handleDeleteClick = (cat) => {
        setDeletingCategory(cat);
    };

    const handleConfirmDelete = () => {
        if (deletingCategory) {
            deleteMutation.mutate(deletingCategory._id);
        }
    };

    // Start Editing
    const startEditing = (cat) => {
        setEditingCategory(cat);
        setEditFormData({
            Categories_name: cat.Categories_name,
            Brand_Name: cat.Brand_Name
        });
    };

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa]">
                <p className="text-[#3a405a] font-medium">Checking authorization...</p>
            </div>
        );
    }

    // Improved Restricted Access UI for non-admin users
    if (!isAuthorized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa] p-4 sm:p-6 text-center">
                <div className="bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 max-w-lg w-full flex flex-col items-center justify-center relative overflow-hidden">
                    {/* Decorative accent background glows */}
                    <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#f2b79f]/20 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-[#aec5eb]/20 rounded-full blur-2xl pointer-events-none" />

                    <div className="w-16 h-16 rounded-2xl bg-[#f2b79f]/20 border border-[#f2b79f]/30 flex items-center justify-center text-[#f2b79f] mb-5 shadow-inner">
                        <span className="material-icons text-3xl">gpp_maybe</span>
                    </div>

                    <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14] mb-3 shadow-sm">
                        Restricted Access
                    </span>

                    <h2 className="text-2xl font-extrabold tracking-tight text-white mb-2">
                        Admin Permission Required
                    </h2>

                    <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-sm mb-8 leading-relaxed">
                        You do not have administrative privileges to manage categories. Only authorized administrators can view, upload, edit, or delete category data.
                    </p>

                    <Link
                        href="/Components/Home"
                        className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
                    >
                        <span className="material-icons text-base">home</span>
                        Return to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#f4f7fa] py-10 px-4 sm:px-6 lg:px-8 text-slate-800">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Header */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#8cba80]/20 text-[#2d5724] mb-1">
                            Admin Dashboard
                        </span>
                        <h1 className="text-2xl font-extrabold text-[#3a405a]">Category Management</h1>
                        <p className="text-xs text-slate-500 mt-0.5">Upload, view, update, and manage e-commerce product categories</p>
                    </div>
                    <Link
                        href="/Components/Home"
                        className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-1"
                    >
                        <span className="material-icons text-base">arrow_back</span>
                        Back to Home
                    </Link>
                </div>

                {/* Notification Alert */}
                {message.text && (
                    <div
                        className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 shadow-sm ${message.type === 'success'
                            ? 'bg-[#8cba80]/20 text-[#2d5724] border border-[#8cba80]/40'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <span className="material-icons text-lg">
                                {message.type === 'success' ? 'check_circle' : 'error'}
                            </span>
                            <span>{message.text}</span>
                        </div>
                        <button onClick={() => setMessage({ type: '', text: '' })} className="text-xs font-bold opacity-70 hover:opacity-100">
                            Dismiss
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                    {/* Left Column: Add / Upload Form */}
                    <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 lg:sticky lg:top-24">
                        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                            <span className="material-icons text-[#3a405a]">add_circle_outline</span>
                            <h2 className="text-base font-bold text-[#3a405a]">Upload New Category</h2>
                        </div>

                        <form onSubmit={handleAddSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-[#3a405a] mb-1.5 uppercase tracking-wide">
                                    Category Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="Categories_name"
                                    value={formData.Categories_name}
                                    onChange={handleChange}
                                    placeholder="e.g. Electronics"
                                    required
                                    minLength={3}
                                    maxLength={40}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 text-xs outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#3a405a] mb-1.5 uppercase tracking-wide">
                                    Brand Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="Brand_Name"
                                    value={formData.Brand_Name}
                                    onChange={handleChange}
                                    placeholder="e.g. Sony"
                                    required
                                    minLength={3}
                                    maxLength={40}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 text-xs outline-none transition-all"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={addMutation.isPending}
                                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#3a405a] hover:opacity-90 active:scale-[0.99] disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                            >
                                <span className="material-icons text-base">
                                    {addMutation.isPending ? 'sync' : 'cloud_upload'}
                                </span>
                                {addMutation.isPending ? 'Uploading...' : 'Upload Category'}
                            </button>
                        </form>
                    </div>

                    {/* Right Column: View All Categories Table & Search Form */}
                    <div className="lg:col-span-2 bg-white rounded-2xl shadow-md border border-slate-200 p-6 space-y-4">

                        {/* Header Strip & UI-Only Search Form */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <span className="material-icons text-[#3a405a]">category</span>
                                <h2 className="text-base font-bold text-[#3a405a]">All Categories</h2>
                            </div>

                            {/* UI-Only Search Bar */}
                            <div className="flex items-center gap-2 flex-1 sm:max-w-xs">
                                <div className="relative w-full">
                                    <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                                        search
                                    </span>
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search category or brand..."
                                        className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 text-xs outline-none transition-all"
                                    />
                                </div>
                                <span className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-600 shrink-0">
                                    {filtered_Category_Data?.length} Total
                                </span>
                            </div>
                        </div>

                        {categoriesLoading ? (
                            <p className="text-xs text-slate-500 py-8 text-center">Loading categories...</p>
                        ) : categoriesFetchError ? (
                            <p className="text-xs text-rose-500 py-8 text-center">Failed to fetch categories.</p>
                        ) : filtered_Category_Data.length === 0 ? (
                            <div className="text-center py-12">
                                <span className="material-icons text-4xl text-slate-300 mb-2">inventory_2</span>
                                <p className="text-xs font-semibold text-slate-500">No categories found.</p>
                                <p className="text-[11px] text-slate-400 mt-0.5">Upload a new category using the form on the left.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto rounded-xl border border-slate-100">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50 text-[#3a405a]">
                                            <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">ID</th>
                                            <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Category Name</th>
                                            <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Brand Name</th>
                                            <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px] text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filtered_Category_Data.map((cat, index) => (
                                            <tr key={cat._id || index} className="hover:bg-slate-50/80 transition-colors">
                                                <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px] max-w-[120px] truncate" title={cat._id}>{cat._id}</td>
                                                <td className="py-3.5 px-4 font-semibold text-slate-800">{cat.Categories_name}</td>
                                                <td className="py-3.5 px-4 text-slate-600">{cat.Brand_Name}</td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            onClick={() => startEditing(cat)}
                                                            className="p-1.5 rounded-lg text-slate-600 hover:text-[#3a405a] hover:bg-slate-100 transition-colors"
                                                            title="Update Category"
                                                        >
                                                            <span className="material-icons text-base">edit</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteClick(cat)}
                                                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                                                            title="Delete Category"
                                                        >
                                                            <span className="material-icons text-base">delete</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                </div>

            </div>

            {/* Update Category Modal */}
            {editingCategory && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="text-base font-bold text-[#3a405a]">Update Category</h3>
                            <button
                                onClick={() => setEditingCategory(null)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <span className="material-icons text-lg">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-[#3a405a] mb-1.5 uppercase tracking-wide">
                                    Category Name
                                </label>
                                <input
                                    type="text"
                                    name="Categories_name"
                                    value={editFormData.Categories_name}
                                    onChange={handleEditChange}
                                    required
                                    minLength={3}
                                    maxLength={40}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 text-xs outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#3a405a] mb-1.5 uppercase tracking-wide">
                                    Brand Name
                                </label>
                                <input
                                    type="text"
                                    name="Brand_Name"
                                    value={editFormData.Brand_Name}
                                    onChange={handleEditChange}
                                    required
                                    minLength={3}
                                    maxLength={40}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 text-xs outline-none transition-all"
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={updateMutation.isPending}
                                    className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#3a405a] hover:opacity-90 disabled:opacity-50 transition-all"
                                >
                                    {updateMutation.isPending ? 'Updating...' : 'Save Changes'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditingCategory(null)}
                                    className="py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Custom Tailwind Delete Confirmation Modal */}
            {deletingCategory && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#222636]/60 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 sm:p-8 space-y-6 text-center relative overflow-hidden">

                        {/* Top Decorative Warning Icon */}
                        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center mx-auto shadow-xs">
                            <span className="material-icons text-3xl">delete_forever</span>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-lg font-extrabold text-[#3a405a]">
                                Are you sure you want to delete this category?
                            </h3>
                            <p className="text-xs text-slate-500">
                                Category: <span className="font-bold text-slate-700">"{deletingCategory.Categories_name}"</span> (Brand: {deletingCategory.Brand_Name})
                            </p>
                        </div>

                        {/* Modal Action Buttons */}
                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeletingCategory(null)}
                                disabled={deleteMutation.isPending}
                                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={deleteMutation.isPending}
                                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                            >
                                <span className="material-icons text-base">
                                    {deleteMutation.isPending ? 'sync' : 'delete'}
                                </span>
                                {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
