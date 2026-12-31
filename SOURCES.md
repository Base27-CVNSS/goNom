# Nguồn và cách đọc dữ liệu goNôm 2.1

Mã tích hợp do Long Ngo phát triển theo MIT. Giữ bản quyền từng nguồn trong các thư mục credits và ref. Quyền sử dụng của phông và dữ liệu đi theo từng bộ riêng. Dữ liệu âm đọc hỗ trợ chọn chữ, không thay thế việc khảo đính văn bản.

## Chữ và âm

- [Base27-CVNSS/goNom](https://github.com/Base27-CVNSS/goNom/tree/9d0fefc07bd8194cc990e534092f271c584882ed), Mike Vo, MIT. Dùng raw-data/combined-list.csv và bảng âm tiết Lua. Sửa khi biên dịch khóa sai dấu của 中國 và ký tự dư sau 𡄰. Giữ 省井 với một âm tỉnh trong danh sách cần đối chiếu, tạm không đưa vào gợi ý.
- [Nomkey](https://github.com/cryptofundsasia-code/Nomkey/tree/2ce75b0641a7eab20cf080a8d23669147ee20a5a) của Long Ngo, MIT. Giữ words, priority, phrases, codes. Các cụm từ qua Nôm Na Việt, mã Thương Hiệt và Song phím từ Unihan, Ngũ Bút 86 từ Kyle Bing. Xem LICENSE, RIME-LICENSE, WUBI-LICENSE và UNICODE-LICENSE trong ref/nomkey. Cụm do nguồn đối sánh tự động có thể cần hiệu đính.
- [xulytiengviet/goNom](https://github.com/xulytiengviet/goNom/tree/504b4332f2c4233800a8f48659ed73a35edbd379), MIT. Dùng hàm forms trong gonome/build_aliases.py để sinh khóa VNI và Telex. Ứng dụng này không nhúng UniKey. Đối chiếu theo từ điển của goNôm.
- [Thu Trâm](https://github.com/thu-tram/tu-dien-han-nom/tree/94cb4466ab98e4818a30dc6de795826a1c4b8bd6), Unlicense. Trích cặp kanji và mean có âm vào hanviet.tsv. Không lấy hình nét bút hay toàn văn giải thích.
- [Nôm Na Việt](https://github.com/nomnaviet/nomnaviet-contrib/tree/408d1603ee17219f78fdae1e0e4b9cceebb43e3b), catalog.json chỉ lấy hình chữ, loại tự dạng, bộ và số nét. Không dùng các cột code và note của từ điển. Xem credits/NNV-NOTICE.md và giấy phép Unicode. Tự dạng Hán có thể được sử dụng theo lối Nôm.
- [Kai Hanzi](https://github.com/binhbuithithanh/hanzi-sino-vietnamese/tree/49e5d28ce44ae737bcfc8c1de8f1b26cfdf6dbbd), CC BY 4.0. kai.json giữ âm Hán Việt và nghĩa tiếng Việt của các chữ đơn thể và dạng phồn thể tương ứng. Xem credits/Kai-NOTICE.md và Kai-LICENSE.txt.
- [CVNSS/tudienHanViet](https://huggingface.co/spaces/CVNSS/tudienHanViet/tree/47f603438200a7633cb8237c821f8ddee1d60f24) của Long Ngo. Dữ liệu này chỉ nạp theo thao tác của người dùng. Bộ đọc chỉ nhận dữ liệu, không chạy mã JavaScript bên ngoài. Có thể tải dictionaryData.js trong mục Files và nhập nếu máy chủ chặn truy cập chéo nguồn. Khi nạp, trình duyệt gửi yêu cầu tải trọn bộ từ điển, không gửi nội dung truy vấn. Dữ liệu bổ sung trong IndexedDB chỉ tồn tại trong hồ sơ trình duyệt hiện tại.

## Nghĩa và cấu tạo

- Chú giải trong data/notes.tsv được biên soạn cho từng trường hợp. [Nguyễn Quang Hồng, Giới thuyết về chữ Hán chữ Nôm trong tác phẩm văn Nôm](https://nomfoundation.org/Conf2006/NQHong_GiaithuyetNom.pdf), [Tự điển chữ Nôm dẫn giải](https://www.nomfoundation.org/nom-tools/Tu-Dien-Chu-Nom-Dan_Giai), [Ngữ âm tiếng Việt](https://khoaspnv.vinhuni.edu.vn/DATA/34/upload/516/documents/2016/07/ngu_am_tieng_viet.pdf), [HVdic, khề](https://hvdic.thivien.net/nom/kh%E1%BB%81), [Wiktionary, 𢁋](https://en.wiktionary.org/wiki/𢁋). Các ví dụ ghi “Sơ đồ” theo bảng phân loại mượn và tự tạo được cung cấp cho dự án. Các cách phân loại có thể khác giữa tác giả. Tránh đồng nhất một phép tạo chữ với mọi cách đọc của cùng tự dạng.
- [Phong Phan, CVDICT](https://github.com/ph0ngp/CVDICT/tree/c379d909e308343a247e51619f7839a2060a271c), chuyển ngữ từ [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict), CEDICT © 1997–1998 Paul Andrew Denisowski. Lọc dòng đơn tự trong CVDICT.u8 vào data/cv.txt, gom theo cả hai tự dạng, bỏ phiên âm và đổi dấu ngăn nghĩa trong web/cv.js. Hai tệp phân phối theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), xem credits/CC-BY-SA-4.0.txt. Bản dịch có hỗ trợ tự động, dùng để tham khảo.
- [Unihan 17.0.0](https://github.com/unicode-org/unicodetools/tree/main/unicodetools/data/ucd/17.0.0/Unihan), kDefinition, Unicode License v3. Giữ nghĩa Anh có ghi nguồn nếu không có nghĩa Việt. Không tự suy âm Hán Việt từ kVietnamese.
- [Shaunak Kishore, Make Me a Hanzi](https://github.com/skishore/makemeahanzi/tree/bddc96d41bef78427ed0e034e9f7e31d71fd1b92), qua [bộ phân tích của ducthanhbui99](https://github.com/ducthanhbui99/chinese/tree/caa7080e812dbeca806666fceb60c665c27fe210/data), từ CJKlib và Unihan. web/parts.js là bảng độc lập LGPL-3.0-or-later. Trích từ analysis-0 đến analysis-5.json, giữ các trường IDS, bộ, loại, phần nghĩa, phần âm. Chỉ mô tả cấu trúc Hán. Có thể thay trực tiếp bảng bằng bản sửa theo cùng cấu trúc. Xem credits/MakeMeAHanzi-* và GPL-3.txt.

## Chỉ mục xuất xứ

Xuất xứ trong goNôm có nghĩa là vị trí có thể đối chiếu được, không xác định lần đầu xuất hiện. Các ký hiệu câu, dòng, đoạn và tờ giữ đơn vị riêng cho từng nguồn. Các mục trong web/works.js xác định thứ tự bản và đường dẫn. Những văn bản sau do các cộng tác viên Wikisource tiếng Việt số hóa. Liên kết dùng phiên bản cố định và có lịch sử đóng góp tại trang nguồn.

| Tác phẩm | Bản đối chiếu | Đơn vị |
| --- | --- | --- |
| Truyện Kiều, Nguyễn Du | [Liễu Văn Đường 1871](https://vi.wikisource.org/w/index.php?oldid=95518), [Kinh Tự Đức 1870](https://vi.wikisource.org/w/index.php?oldid=95519), [Kiều Oánh Mậu 1902](https://vi.wikisource.org/w/index.php?oldid=95522), [Duy Minh Thị 1872](https://vi.wikisource.org/w/index.php?oldid=95521) | Số câu của từng bản, có chỗ số trùng hoặc nhảy |
| [Chinh phụ ngâm](https://vi.wikisource.org/w/index.php?oldid=206698) | Đặng Trần Côn, bản diễn Nôm ghi Đoàn Thị Điểm theo tiêu đề nguồn | Số câu phiên âm. Câu 14 thiếu dòng Nôm tương ứng, giữ riêng phần phiên âm |
| [Bình Ngô đại cáo](https://vi.wikisource.org/w/index.php?oldid=205842) | Nguyễn Trãi | Dòng văn bản, đếm từ Đại thiên hành hóa |
| [Dụ chư tỳ tướng hịch văn](https://vi.wikisource.org/w/index.php?oldid=192240) | Trần Quốc Tuấn | Dòng Hán, đếm từ Dư thường văn chi |
| [Cáo tật thị chúng](https://vi.wikisource.org/w/index.php?oldid=203812) | Mãn Giác | Số câu |
| [Nam quốc sơn hà](https://vi.wikisource.org/w/index.php?oldid=206534) | Theo bản chữ Hán và âm Hán Việt | Số câu |
| [Chiếu dời đô](https://vi.wikisource.org/w/index.php?oldid=115831) | Lý Công Uẩn | Ba đoạn, bỏ nhan đề |
| [Bánh trôi nước](https://vi.wikisource.org/w/index.php?oldid=76694) | Hồ Xuân Hương | Chỉ đối chiếu âm qua bản Quốc ngữ |

Chỉ mục cũng ghi vị trí được dẫn gián tiếp trong bài Nguyễn Quang Hồng ở trên (Các Thánh truyện, chữ 末), Tự điển chữ Nôm dẫn giải ([trời](https://www.nomfoundation.org/nom-tools/Tu-Dien-Chu-Nom-Dan_Giai/Tu-Dien-Chu-Nom-Dan_Giai?nom=%F0%A1%97%B6&radicalNum=37&strokeCt=4&uiLang=en), [người](https://www.nomfoundation.org/nom-tools/Tu-Dien-Chu-Nom-Dan_Giai?nom=%F0%A0%8A%9B&radicalNum=9&strokeCt=8&uiLang=en)) và khảo cứu [220 năm quốc hiệu Việt Nam và đôi điều thảo luận](https://nghiencuuquocte.org/2024/08/23/220-nam-quoc-hieu-viet-nam-va-doi-dieu-thao-luan/) về hai bài thơ đề trên đồ sứ của Nguyễn Phúc Chu. Việc ghi nhận 越南 chưa giải quyết cách hiểu trong từng bài.

### Cập nhật và kiểm định

Bộ cài giữ danh sách đối chiếu ở data/attestations.json, không lưu toàn văn. Lệnh dựng thông thường đọc danh sách này và ánh xạ từng cặp tới tệp nguồn ở [mốc từ điển](https://github.com/Base27-CVNSS/goNom/tree/58c3999a1060c8041c508960f826617261cdb535). Khi sửa bộ từ điển cần đổi mốc tương ứng. Mục Kai Hanzi tra theo khóa chữ. Tên bộ từ điển hay bảng gõ chỉ là chỉ dẫn tra cứu.

Để biên soạn lại, chuẩn bị TSV UTF-8 không tiêu đề gồm bốn cột mã bản 0–10 theo web/works.js, vị trí, chữ gốc, phiên âm. Mỗi dòng là một cặp đã căn chỉnh và bỏ chú thích. Chừa trống cột chữ nếu bản chỉ có phiên âm. Chạy `python tools/attest.py duong-dan.tsv` rồi kiểm tra các mục thêm, dựng lại theo README. Các dẫn chứng gián tiếp được ghi riêng trong công cụ. Khi đổi bản văn, cập nhật liên kết và kiểm thử.

Thuật toán so khớp tiếng giữ dấu, vị trí liên tiếp trong cùng dòng và mặt chữ Unicode. Chỉ ghép nếu số ký tự tương ứng số tiếng và tối thiểu một nửa số cặp đơn, ít nhất hai cặp, khớp từ điển. Bỏ qua mã chữ chưa xác định và các cụm qua dấu ngắt. Nếu chỉ khớp chuỗi tiếng, hiển thị riêng ở phần trùng âm. Dẫn chứng tự động có thể sai do bản phiên âm, chữ dị thể hoặc vị trí lệch. Đối chiếu lại bản gốc trước khi trích dẫn học thuật. Các liên kết Wikisource mở đúng ấn bản, người đọc tra số câu, dòng hoặc đoạn đã hiện.

## Danh mục dùng chung

web/resources.js giữ số mục gốc của 500 bản ghi tham khảo, 7 tầng và 17 chủ đề, không nhúng mã chạy của trang cung cấp. Mô tả, nhãn khu vực và thông số mang tính tham khảo. Ngày 31/12/2026 đối chiếu tên kho bằng thông tin công khai của GitHub. Có 181 mục dẫn trực tiếp đến kho công khai, 220 mục gợi ý kho liên quan, 15 mục dẫn đến nguồn khác và 84 mục cần xác minh. Số mục không phải số kho riêng biệt. Kho liên quan có thể là dự án nền, không xác nhận một phiên bản phụ hay chức năng cụ thể. Liên kết bên ngoài có thể thay đổi. Giấy phép MIT của goNôm không áp dụng cho các dự án độc lập trong danh mục.

## Phông

- [Playfair Display](https://github.com/google/fonts/tree/main/ofl/playfairdisplay), [Lora](https://github.com/google/fonts/tree/main/ofl/lora) từ Google Fonts, SIL OFL 1.1. Lưu tại máy cùng thông báo trong credits. Tham khảo [trang xulytiengviet](https://github.com/xulytiengviet/xulytiengviet). Họa tiết SVG do dự án vẽ cách điệu theo mô típ [trống Ngọc Lũ](https://baotanglichsu.vn/VI/Articles/1001/19707/bao-vat-quoc-gia-viet-nam-trong-djong-ngoc-lu.html).

- [Be Vietnam Pro](https://github.com/google/fonts/tree/main/ofl/bevietnampro), Google Fonts, SIL OFL 1.1, hai độ đậm tại máy.
- GoNomSerif là tập con đổi tên của [Noto Serif CJK TC](https://github.com/notofonts/noto-cjk), SIL OFL 1.1, chọn chữ theo danh mục bộ gõ. Xem credits/Noto-CJK.txt.
- [Nom Na Tong](https://github.com/nomfoundation/font), Vietnamese Nôm Preservation Foundation, MIT, bản ExtBG qua [make-me-a-chunom](https://github.com/nomnaviet/make-me-a-chunom/tree/main/public/nom-fonts). [NNV Khải Nôm và Khải Nôm Ext](https://github.com/nomnaviet/nnv-fonts), Nôm Na Việt, OFL. Một số nét do máy dựng. Với chữ hiếm hoặc biến thể, cần kiểm tra lại trên bản gốc.
