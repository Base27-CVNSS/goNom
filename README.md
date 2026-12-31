# goNôm 2.1 · Bộ gõ và Kho Hán Nôm

[Trang web](https://base27-cvnss.github.io/goNom/) · [Tải bản mới](https://github.com/Base27-CVNSS/goNom/releases/latest) · [Kiểm thử](https://github.com/Base27-CVNSS/goNom/actions) · [Nguồn dữ liệu](SOURCES.md)

Dùng chung bộ tra cứu và giao diện tiếng Việt trên web, Chrome/Edge và Windows. Gõ theo Quốc ngữ, Telex, VNI hoặc mã Thương Hiệt, Ngũ Bút 86, Song phím. Bản thảo xử lý tại máy.

- Gõ **trời** hoặc **trowif** để xem cách ghép 天 và 上. Gõ **末** để so sánh mạt với mắt, mặt, mất. Thử **bang82**, **Việt Nam**, **U+215F6**. Dùng phím mũi tên, Enter, Alt + 1–9, Page Up và Page Down.
- Mỗi trang có 10, 50 hoặc 100 gợi ý. Xếp theo khớp âm, cụm từ, biến thể bỏ dấu và tiền tố. Tắt mở rộng để giới hạn, gõ không dấu vẫn có thể khớp nhiều thanh. Không tự tổ hợp để tăng số kết quả.
- Kho gồm 63.114 cặp âm và cách viết đã gộp trùng, trong đó có 30.172 cặp cho cụm từ. Có 47 trường hợp chú giải riêng, 9.565 mục cấu trúc chữ Hán từ Make Me a Hanzi. Âm, loại tự dạng và cách dùng trong văn bản là những trường khác nhau. Dấu gạch ngang cho biết chưa có dữ liệu phù hợp.
- Kho Hán Nôm cho phép nạp hoặc nhập dữ liệu CVNSS để bổ sung nghĩa. Xem [thuyết minh](SOURCES.md). Không gửi nội dung soạn thảo tới dịch vụ bên ngoài. Sổ tay và cài đặt chuyển bằng tệp JSON. Không có tài khoản hoặc đồng bộ nền.

## Tra cứu xuất xứ

Mở [Kho Hán Nôm](https://base27-cvnss.github.io/goNom/#kho), gõ **trời đất**, **nhân nghĩa** hoặc **Việt Nam**. Chọn một cách viết để xem tác phẩm, bản văn và vị trí. Dấu ◆ đánh dấu cặp khớp cả chữ và âm. Dùng **Tra theo tác phẩm** rồi chọn **Xem toàn bộ mục khớp** để duyệt riêng các chữ và cụm từ có dẫn chứng trong tác phẩm ấy.

- 6.126 cặp có dẫn chứng khớp chữ và âm, gồm 1.117 cụm từ. Chỉ mục giữ tối đa ba vị trí mỗi bản cho mỗi kiểu đối chiếu.
- 16.028 cặp chỉ trùng phiên âm ở một hoặc nhiều văn bản. Đừng dùng trùng âm để kết luận tác phẩm viết đúng mặt chữ đang tra.
- 40.960 cặp còn lại cho biết mục từ điển hoặc dòng trong dữ liệu tra cứu. Chi tiết trong [hồ sơ nguồn](SOURCES.md). Số liệu cho bộ cài gốc, trước khi nạp CVNSS.

## Mã nguồn dùng chung

[Danh mục 500 mục](https://base27-cvnss.github.io/goNom/#nguon) hỗ trợ 7 tầng, 17 chủ đề, tìm kiếm không dấu, lọc theo tình trạng, đánh dấu tại máy và xuất kết quả sang CSV. Truy cập [Nomlang](https://base27-cvnss.github.io/nomlang/) và [kho lập trình Nomlang](https://github.com/Base27-CVNSS/nomlang). Mã goNôm theo [giấy phép MIT](LICENSE), dữ liệu và phông giữ giấy phép riêng.

goNôm · Long Ngo được tài trợ bởi [NNC. Trần Tư Bình - CVNSS4.0](https://github.com/xulytiengviet/)

## Cài đặt

1. **Web** · Giải nén goNom-Offline.zip và mở index.html hoặc mở trang trực tuyến rồi chờ trạng thái sẵn sàng ngoại tuyến. Phông Playfair Display, Lora, Be Vietnam Pro và các phông Hán Nôm đã có trong gói.
2. **Chrome / Edge** · Giải nén goNom-Extension.zip. Mở chrome://extensions hoặc edge://extensions, bật chế độ nhà phát triển và chọn thư mục chứa manifest.json. Đặt con trỏ trong một ô soạn thảo ở trang thường, mở tiện ích bằng Alt + Shift + N rồi chọn Chèn vào trang. Nếu chưa soạn gì, nút này chèn chữ đang chọn. Không hỗ trợ ô mật khẩu, trang đặc quyền hoặc mọi trình soạn thảo tùy biến. Bản nháp của popup lưu tại máy cho đến khi xóa. Quyền activeTab và scripting chỉ dùng để chèn khi yêu cầu. Hai quyền trang chủ phục vụ tải dữ liệu CVNSS.
3. **Windows x64** · Giải nén goNom-Windows-x64.zip, chạy goNom.exe. Bản thử nghiệm chưa ký Authenticode. WebView2 dùng hồ sơ riêng dưới LocalAppData/Base27/goNom, chứa bộ nhớ ngoại tuyến và dữ liệu người dùng. Nếu thiếu Runtime, có thể mở gói ngoại tuyến trong trình duyệt. Dùng Rime bên dưới nếu cần bộ gõ toàn hệ thống.

## Phát triển

Chạy từ thư mục gốc với Python 3.11+ và Node.js 22+. Không gọi mạng khi dựng chỉ mục.

```sh
python -X utf8 tools/build.py
node tests/search.cjs
python -X utf8 tools/package.py
python -m pip install playwright==1.55.0
python -m playwright install chromium
python tests/browser.py
```

Trên Windows có .NET SDK 8, sau bước đóng gói chạy `dotnet publish windows/goNom.csproj -c Release -r win-x64 -o build/windows`. Tùy chọn `--check` kiểm tra việc giải nén dữ liệu tích hợp. Kiểm tra tự động không thay thế trải nghiệm trên máy Windows thật. Các phép thử dùng chung dữ liệu trong web. Giữ các giấy phép đi kèm khi phân phối.

---

# rime-ime-han-nom-data

Han Nom Telex schema and dictionary data for Rime (https://rime.im).

An input method for Vietnamese Han Nom.

Improvements based on [Weasel Hannom](https://chinese.com.vn/weasel-hannom.html) by Keepout2010 <Keepout2010@163.com>, with added data by scraping [Wiktionary](https://www.wiktionary.org) and a more accurate Telex schema.

## Features

- The full unconfirmed Telex input remains available to dictionary and phrase lookup while the preedit shows Vietnamese syllable boundaries.
- Valid Telex converts to Vietnamese on Return, including mixed selected Han-Nom and unselected Vietnamese text.
- Upper-case Telex lookup is supported and case is preserved in the Vietnamese output.
- Tone-key placement variants, `dd`/`Đ`, half-width punctuation, and spacing around punctuation are handled.
- Lua modules provide live preedit preview, syllable segmentation, and Enter-key conversion.

## Installation

Use a Rime distribution with Lua support enabled. Copy `hannom-telex.schema.yaml`, `hannom-telex.dict.yaml`, and the `lua/` directory into the Rime user-data directory, keeping the `lua/` subdirectory, then add `hannom-telex` to `schema_list` in `default.custom.yaml` and redeploy.

```yaml
patch:
  schema_list:
    - schema: hannom-telex
```

The schema depends on Rime's `cangjie5` schema for reverse lookup.

## Status

The schema was developed with Squirrel on macOS. Key-by-key behavior and other Rime distributions have not been re-verified for this revision.

## Data sources

- [Chữ Nôm Standard](https://chunom.org/pages/standard/) (general list, including frequency data for common words)
- [Vietnamese Wiktionary](https://vi.wiktionary.org/wiki/) (syllable-oriented data)
- [HVDic](https://hvdic.thivien.net/rad-hv) (stroke-oriented data)
- [Han-Nom Revival Committee standard lookup](https://www.hannom-rcv.org/standard-nom/Lookup-CHNC.html)

The Lua syllable table is generated from the [7,184-syllable Vietnamese frequency list](https://gist.github.com/hieuthi/1f5d80fca871f3642f61f7e3de883f3a).

## Acknowledgements

The original schema and dictionary work is by Mike Vo (武祥明), building on Weasel Hannom by Keepout2010. The changes in this revision were produced with the **GPT-6 Luna** model.

## License

MIT. See [LICENSE](LICENSE).
