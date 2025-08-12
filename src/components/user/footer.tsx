export default function Footer() {
  const categories = [
    "Semua",
    "Politik",
    "Ekonomi",
    "Olahraga",
    "Teknologi",
    "Kesehatan",
    "Pendidikan",
    "Hiburan",
  ];
  return (
    <>
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
                NewsPortal
              </h3>
              <p className="text-gray-300 mb-4">
                Portal berita terpercaya dengan informasi terkini dan akurat
                untuk masyarakat Indonesia.
              </p>
              <div className="flex space-x-4">
                <button className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors">
                  <span className="text-sm font-bold">f</span>
                </button>
                <button className="w-10 h-10 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors">
                  <span className="text-sm font-bold">t</span>
                </button>
                <button className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center hover:bg-red-700 transition-colors">
                  <span className="text-sm font-bold">yt</span>
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Kategori</h4>
              <ul className="space-y-2 text-gray-300">
                {categories.slice(1).map((category) => (
                  <li key={category}>
                    <a href="#" className="hover:text-white transition-colors">
                      {category}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Tentang Kami</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Redaksi
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Kontak
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Kebijakan Privasi
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Syarat & Ketentuan
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 NewsPortal. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
