
import Link from "next/link";

export default function page() {
    return (
        <div className="flex min-h-[350px] items-center justify-center bg-[#F3F5EF] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-[#D6DFD0] bg-[#FFFFFF] p-8 text-center shadow-lg">

                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#E2E8CE]">
                    <span className="material-icons text-4xl text-[#386641]">
                        shopping_bag
                    </span>
                </div>

                <h2 className="text-2xl font-bold text-[#2F3E32]">
                    Login to Start Shopping
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#6B756B]">
                    Sign in to explore products, add items to your cart,
                    save your favorites, and enjoy a smooth shopping experience.
                </p>

                <Link
                    href="/User_Profile/Login"
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#386641] px-6 py-3 font-semibold text-white transition hover:bg-[#2D5234]"
                >
                    <span className="material-icons text-xl">login</span>
                    Login to Continue
                </Link>

                <p className="mt-4 text-sm text-[#6B756B]">
                    New here?{" "}
                    <Link
                        href="/User_Profile/Signup"
                        className="font-semibold text-[#386641] hover:underline"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}