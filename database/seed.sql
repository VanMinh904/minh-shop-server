USE shopmini;

INSERT INTO categories (name) VALUES
  ('Sneaker'),
  ('Giày chạy bộ'),
  ('Giày tây'),
  ('Phụ kiện');

INSERT INTO products (name, price, image_url, description, stock, category_id) VALUES
  ('Nike Air Force 1 07 White',      2650000, 'https://placehold.co/400x300?text=AF1+White',       'Sneaker cổ thấp kinh điển, da bền đẹp, dễ phối đồ hằng ngày.',       18, 1),
  ('Nike Dunk Low Retro Panda',       2950000, 'https://placehold.co/400x300?text=Dunk+Panda',      'Phối màu trắng đen tương phản dễ mặc, đế cao su bám đường ổn định.', 15, 1),
  ('Adidas Samba OG Core Black',      2790000, 'https://placehold.co/400x300?text=Samba+OG',        'Thân da mềm kết hợp chi tiết da lộn, đế gum cổ điển.',                8,  1),
  ('Adidas Ultraboost Light',         4200000, 'https://placehold.co/400x300?text=Ultraboost+Light','Đệm Light BOOST đàn hồi tốt, thân Primeknit+ ôm chân thoáng khí.',  14, 2),
  ('Puma Velocity Nitro 2',           2890000, 'https://placehold.co/400x300?text=Velocity+Nitro+2','Đệm NITRO FOAM cân bằng giữa độ êm và độ phản hồi cho cự ly trung bình.',10, 2),
  ('Nike Pegasus 41',                 3490000, 'https://placehold.co/400x300?text=Pegasus+41',      'Đệm ReactX kết hợp Air Zoom ở mũi và gót, bền bỉ cho chạy bộ.',     17, 2),
  ('Clarks Tilden Cap Oxford',        3150000, 'https://placehold.co/400x300?text=Clarks+Oxford',   'Giày tây Oxford da thật màu đen, đế êm phù hợp công sở.',           9,  3),
  ('MinhShoe Derby Da Bò Nâu',        1850000, 'https://placehold.co/400x300?text=Derby+Brown',     'Giày Derby da bò hoàn thiện thủ công, form thoải mái cho chân cao.', 16, 3),
  ('MinhShoe Loafer Da Lộn Xanh Rêu', 1690000, 'https://placehold.co/400x300?text=Loafer+Olive',    'Giày lười da lộn mềm mại, tiện lợi cho đi làm và dạo phố.',         7,  3),
  ('New Balance 530 Silver Navy',     2490000, 'https://placehold.co/400x300?text=NB+530',          'Phong cách retro chạy bộ thập niên 90, nhẹ và êm khi di chuyển.',    12, 1),
  ('Vớ Cổ Trung Thể Thao (Combo 3)',  195000,  'https://placehold.co/400x300?text=Vo+The+Thao',     'Cotton pha spandex co giãn tốt, thấm hút mồ hôi khi đi giày.',       40, 4),
  ('Bộ Vệ Sinh Giày Chuyên Dụng',     250000,  'https://placehold.co/400x300?text=Shoe+Care+Kit',   'Dung dịch làm sạch an toàn cho da, vải canvas, suede và đế cao su.',25, 4);