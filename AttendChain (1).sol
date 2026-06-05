// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title  AttendChain
 * @notice Sistem absensi berbasis token per mata kuliah.
 *         Syarat UAS: >= 75% kehadiran PER MATKUL (bukan gabungan).
 *         Mendukung gasless transaction via EIP-2771 (Trusted Forwarder).
 * @dev    Deploy di Polygon Amoy Testnet.
 *         Dosen memanggil beriToken(), mahasiswa tidak perlu punya gas.
 * @author Fikri Fadhil Muhamad - 2503015011
 *         Teknik Informatika UHAMKA
 *         Pembimbing: Dr. Dan Mugisidi, S.T., M.Si.
 */
contract AttendChain {

    // ─── EIP-2771 GASLESS SUPPORT ────────────────────────────
    // Trusted Forwarder adalah kontrak relayer (Gelato / OpenGSN).
    // Jika caller = trustedForwarder, ambil alamat pengirim asli
    // dari 20 byte terakhir calldata (bukan msg.sender biasa).
    address public trustedForwarder;

    constructor(address _trustedForwarder) {
        trustedForwarder = _trustedForwarder;
        owner = msg.sender;
    }

    function _msgSender() internal view returns (address sender) {
        if (msg.sender == trustedForwarder && msg.data.length >= 20) {
            assembly {
                sender := shr(96, calldataload(sub(calldatasize(), 20)))
            }
        } else {
            sender = msg.sender;
        }
    }

    // ─── ACCESS CONTROL ──────────────────────────────────────
    address public owner;

    modifier onlyOwner() {
        require(_msgSender() == owner, "Bukan owner");
        _;
    }

    modifier onlyDosen() {
        require(dosenTerdaftar[_msgSender()], "Bukan dosen terdaftar");
        _;
    }

    // ─── DATA STRUCTURES ─────────────────────────────────────

    struct MataKuliah {
        string kode;
        string nama;
        uint16 totalPertemuan;  // biasanya 16
        uint16 syaratPersen;    // 75 = 75%
        bool   aktif;
    }

    struct Mahasiswa {
        string nama;
        bool   terdaftar;
    }

    mapping(bytes32 => MataKuliah) public mataKuliah;
    bytes32[] public daftarKodeMatkul;

    mapping(address => Mahasiswa)  public mahasiswa;
    mapping(address => bool)       public dosenTerdaftar;
    mapping(address => string)     public namaDosen;

    // wallet => kode matkul => jumlah token kehadiran
    mapping(address => mapping(bytes32 => uint16)) public tokenKehadiran;

    // wallet => kode matkul => nomor pertemuan => sudah hadir?
    // Mencegah dosen beri token 2x di pertemuan yang sama
    mapping(address => mapping(bytes32 => mapping(uint16 => bool))) public sudahHadir;

    // ─── EVENTS ──────────────────────────────────────────────
    event TokenDiberikan(
        address indexed mahasiswaAddr,
        bytes32 indexed kodeMatkul,
        uint16  pertemuan,
        address dosen,
        uint256 timestamp
    );
    event MahasiswaDaftar(address indexed addr, string nama);
    event MatkulDitambah(bytes32 indexed kode, string nama);
    event DosenDitambah(address indexed addr, string nama);

    // ─── SETUP (Owner) ───────────────────────────────────────

    function tambahDosen(address _addr, string calldata _nama) external onlyOwner {
        dosenTerdaftar[_addr] = true;
        namaDosen[_addr] = _nama;
        emit DosenDitambah(_addr, _nama);
    }

    function hapusDosen(address _addr) external onlyOwner {
        dosenTerdaftar[_addr] = false;
    }

    function tambahMatkul(
        string calldata _kode,
        string calldata _nama,
        uint16 _totalPertemuan,
        uint16 _syaratPersen
    ) external onlyOwner {
        bytes32 key = keccak256(abi.encodePacked(_kode));
        require(!mataKuliah[key].aktif, "Matkul sudah ada");
        mataKuliah[key] = MataKuliah(_kode, _nama, _totalPertemuan, _syaratPersen, true);
        daftarKodeMatkul.push(key);
        emit MatkulDitambah(key, _nama);
    }

    function daftarMahasiswa(address _addr, string calldata _nama) external onlyOwner {
        mahasiswa[_addr] = Mahasiswa(_nama, true);
        emit MahasiswaDaftar(_addr, _nama);
    }

    // ─── CORE: BERI TOKEN ────────────────────────────────────

    /**
     * @notice Dosen memberikan 1 token kehadiran ke mahasiswa
     * @param _mahasiswaAddr wallet address mahasiswa
     * @param _kodeMatkul    kode matkul, contoh "TIF202"
     * @param _nomorPertemuan nomor pertemuan (1-16)
     *
     * Gas dibayar DOSEN. Mahasiswa tidak perlu MATIC/POL.
     */
    function beriToken(
        address _mahasiswaAddr,
        string calldata _kodeMatkul,
        uint16 _nomorPertemuan
    ) external onlyDosen {
        bytes32 key = keccak256(abi.encodePacked(_kodeMatkul));

        require(mataKuliah[key].aktif, "Matkul tidak ditemukan");
        require(mahasiswa[_mahasiswaAddr].terdaftar, "Mahasiswa belum terdaftar");
        require(
            _nomorPertemuan >= 1 && _nomorPertemuan <= mataKuliah[key].totalPertemuan,
            "Nomor pertemuan tidak valid"
        );
        require(
            !sudahHadir[_mahasiswaAddr][key][_nomorPertemuan],
            "Token sudah diberikan di pertemuan ini"
        );

        sudahHadir[_mahasiswaAddr][key][_nomorPertemuan] = true;
        tokenKehadiran[_mahasiswaAddr][key] += 1;

        emit TokenDiberikan(
            _mahasiswaAddr, key, _nomorPertemuan, _msgSender(), block.timestamp
        );
    }

    /**
     * @notice Batch: beri token ke banyak mahasiswa sekaligus
     * @dev Lebih hemat gas daripada beriToken() satu per satu
     */
    function beriTokenBatch(
        address[] calldata _addrs,
        string calldata _kodeMatkul,
        uint16 _nomorPertemuan
    ) external onlyDosen {
        bytes32 key = keccak256(abi.encodePacked(_kodeMatkul));
        require(mataKuliah[key].aktif, "Matkul tidak ditemukan");
        require(
            _nomorPertemuan >= 1 && _nomorPertemuan <= mataKuliah[key].totalPertemuan,
            "Nomor pertemuan tidak valid"
        );

        for (uint256 i = 0; i < _addrs.length; i++) {
            address addr = _addrs[i];
            if (
                mahasiswa[addr].terdaftar &&
                !sudahHadir[addr][key][_nomorPertemuan]
            ) {
                sudahHadir[addr][key][_nomorPertemuan] = true;
                tokenKehadiran[addr][key] += 1;
                emit TokenDiberikan(addr, key, _nomorPertemuan, _msgSender(), block.timestamp);
            }
        }
    }

    // ─── VIEW: CEK KEHADIRAN ─────────────────────────────────

    function getToken(address _addr, string calldata _kodeMatkul)
        external view returns (uint16)
    {
        bytes32 key = keccak256(abi.encodePacked(_kodeMatkul));
        return tokenKehadiran[_addr][key];
    }

    /**
     * @notice Cek layak UAS untuk 1 matkul
     * @dev LOGIKA BENAR: eligibility per-matkul, bukan gabungan
     *      layak = tokenDapat >= ceil(totalPertemuan * syaratPersen / 100)
     *      Contoh: ceil(16 * 75 / 100) = 12 token minimum
     */
    function cekLayakUAS(address _addr, string calldata _kodeMatkul)
        external view returns (bool layak, uint16 tokenDapat, uint16 tokenMinimum)
    {
        bytes32 key = keccak256(abi.encodePacked(_kodeMatkul));
        MataKuliah memory mk = mataKuliah[key];
        require(mk.aktif, "Matkul tidak ditemukan");

        tokenDapat   = tokenKehadiran[_addr][key];
        tokenMinimum = uint16((uint256(mk.totalPertemuan) * mk.syaratPersen + 99) / 100);
        layak        = tokenDapat >= tokenMinimum;
    }

    /**
     * @notice Cek kelayakan semua matkul sekaligus
     */
    function cekSemuaLayakUAS(address _addr)
        external view
        returns (
            bytes32[] memory kodeMatkul,
            bool[]    memory layakList,
            uint16[]  memory tokenList,
            uint16[]  memory minimumList
        )
    {
        uint256 n = daftarKodeMatkul.length;
        kodeMatkul  = new bytes32[](n);
        layakList   = new bool[](n);
        tokenList   = new uint16[](n);
        minimumList = new uint16[](n);

        for (uint256 i = 0; i < n; i++) {
            bytes32 key = daftarKodeMatkul[i];
            MataKuliah memory mk = mataKuliah[key];
            uint16 token   = tokenKehadiran[_addr][key];
            uint16 minimum = uint16((uint256(mk.totalPertemuan) * mk.syaratPersen + 99) / 100);

            kodeMatkul[i]  = key;
            tokenList[i]   = token;
            minimumList[i] = minimum;
            layakList[i]   = token >= minimum;
        }
    }

    function getMatkul(string calldata _kode)
        external view
        returns (string memory nama, uint16 totalPertemuan, uint16 syaratPersen, bool aktif)
    {
        bytes32 key = keccak256(abi.encodePacked(_kode));
        MataKuliah memory mk = mataKuliah[key];
        return (mk.nama, mk.totalPertemuan, mk.syaratPersen, mk.aktif);
    }

    function jumlahMatkul() external view returns (uint256) {
        return daftarKodeMatkul.length;
    }

    function updateTrustedForwarder(address _forwarder) external onlyOwner {
        trustedForwarder = _forwarder;
    }
}
