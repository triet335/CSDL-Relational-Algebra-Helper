CREATE TABLE  CGTRINH (
	STT_CTR int NOT NULL ,
	TEN_CTR varchar (20)  NULL ,
	DIACHI_CTR varchar (20)  NULL ,
	TINH_THANH varchar (15)  NULL ,
	KINH_PHI int NULL ,
	TEN_CHU varchar (20)  NULL ,
	TEN_THAU varchar (20)  NULL ,
	NGAY_BD date NULL 
) ;


CREATE TABLE  CHUNHAN (
	TEN_CHU varchar (20)  NOT NULL ,
	DCHI_CHU varchar (20)  NULL 
) ;


CREATE TABLE  CHUTHAU (
	TEN_THAU varchar (20)  NOT NULL ,
	TEL char (7)  NULL ,
	DCHI_THAU varchar (20)  NULL 
) ;


CREATE TABLE  CONGNHAN (
	HOTEN_CN varchar (20)  NOT NULL ,
	NAMS_CN int NULL ,
	NAM_VAO_N int NULL ,
	CH_MON varchar (10)  NULL 
) ;


CREATE TABLE  KTRUCSU (
	HOTEN_KTS varchar (20)  NOT NULL ,
	NAMS_KTS int NULL ,
	PHAI char (2)  NULL ,
	NOI_TN varchar (15)  NULL ,
	DCHI_LL_KTS varchar (30)  NULL 
) ;


CREATE TABLE  THAMGIA (
	HOTEN_CN varchar (20)  NOT NULL ,
	STT_CTR int NOT NULL ,
	NGAY_TGIA date NULL ,
	SO_NGAY int NULL 
) ;


CREATE TABLE  THIETKE (
	HOTEN_KTS varchar (20)  NOT NULL ,
	STT_CTR int NOT NULL ,
	THU_LAO int NULL 
) ;


ALTER TABLE  CGTRINH ADD 
	CONSTRAINT PK_CGTRINH PRIMARY KEY  	(STT_CTR	)  ; 


ALTER TABLE  CHUNHAN ADD 
	CONSTRAINT PK_CHUNHAN PRIMARY KEY  (	TEN_CHU	)  ; 


ALTER TABLE  CHUTHAU ADD 
	CONSTRAINT PK_CHUTHAU PRIMARY KEY  (	TEN_THAU	)  ; 


ALTER TABLE  CONGNHAN ADD 
	CONSTRAINT PK_CONGNHAN PRIMARY KEY  (	HOTEN_CN	)  ; 


ALTER TABLE  KTRUCSU ADD 
	CONSTRAINT PK_KTRUCSU PRIMARY KEY  	(	HOTEN_KTS	)  ; 


ALTER TABLE  THAMGIA ADD 
	CONSTRAINT PK_THAMGIA PRIMARY KEY  	(	HOTEN_CN,	STT_CTR	)  ; 


ALTER TABLE  THIETKE ADD 
	CONSTRAINT PK_THIETKE PRIMARY KEY  	(	HOTEN_KTS,	STT_CTR	)  ; 


ALTER TABLE  CGTRINH ADD 
	CONSTRAINT FK_CGTRINH_CHUNHAN FOREIGN KEY 	(	TEN_CHU	) REFERENCES  CHUNHAN (	TEN_CHU	);

ALTER TABLE  CGTRINH ADD 
	CONSTRAINT FK_CGTRINH_CHUTHAU FOREIGN KEY 
	(	TEN_THAU	) REFERENCES  CHUTHAU (	TEN_THAU	);


ALTER TABLE  THAMGIA ADD 
	CONSTRAINT FK_THAMGIA_CGTRINH FOREIGN KEY 
	(		STT_CTR	) REFERENCES  CGTRINH (		STT_CTR	);

ALTER TABLE  THAMGIA ADD 
	CONSTRAINT FK_THAMGIA_CONGNHAN FOREIGN KEY 
	(		HOTEN_CN	) REFERENCES  CONGNHAN (		HOTEN_CN	);


ALTER TABLE  THIETKE ADD 
	CONSTRAINT FK_THIETKE_CGTRINH FOREIGN KEY 	(STT_CTR) REFERENCES  CGTRINH (	STT_CTR	);

ALTER TABLE  THIETKE ADD 
	CONSTRAINT FK_THIETKE_KTRUCSU FOREIGN KEY 
	(	HOTEN_KTS	) REFERENCES  KTRUCSU (	HOTEN_KTS );


insert into  chunhan values ('so t mai du lich','54 xo viet nghe tinh');
insert into  chunhan values ('so van hoa thong tin','101 hai ba trung');
insert into  chunhan values ('so giao duc','29 duong 3/2');
insert into  chunhan values ('dai hoc can tho','56 duong 30/4');
insert into  chunhan values ('cty bitis','29 phan dinh phung');
insert into  chunhan values ('nguyen thanh ha','45 de tham');
insert into  chunhan values ('phan thanh liem','48/6 huynh thuc khan');


insert into  chuthau values ('cty xd so 6','567456','5 phan chu trinh');
insert into  chuthau values ('phong dich vu so xd','206481','2 le van sy');
insert into  chuthau values ('le van son','028374','12 tran nhan ton');
insert into  chuthau values ('tran khai hoan','658432','20 nguyen thai hoc');

insert into  congnhan values ('nguyen thi suu',   45 ,    60  ,'ho');
insert into  congnhan values ('vi chi a',   66  ,    87  ,'han');
insert into  congnhan values ('le manh quoc',   56  ,    71 ,'moc');
insert into  congnhan values ('vo van chin',   40 ,    52  ,'son');
insert into  congnhan values ('le quyet thang',   54  ,    74 ,'son');
insert into  congnhan values ('nguyen hong van',   50  ,    70   ,'dien');
insert into  congnhan values ('dang van son',   48,    65 ,'dien');


insert into  ktrucsu values ('le thanh tung',   1956          ,'1','tp hcm','25 duong 3/2 tp bien hoa');
insert into  ktrucsu values ('le kim dung',   1952          ,'0','ha noi','18/5 phan van tri tp can tho');
insert into  ktrucsu values ('nguyen anh thu',   1970          ,'0','new york usa','khu i dhct tp can tho');
insert into  ktrucsu values ('nguyen song do quyen',   1970          ,'0','tp hcm','73 tran hung dao tp hcm');
insert into  ktrucsu values ('truong minh thai',   1950          ,'1','paris france','12/2/5 tran phu tp hanoi');

insert into  cgtrinh values 
( 1       ,'khach san quoc te','5 nguyen an ninh','can tho',450 ,'so t mai du lich','cty xd so 6','dec-13-1994'); 
insert into  cgtrinh values 
( 2       ,'cong vien thieu nhi','100 nguyen thai hoc','can tho',   200         ,'so van hoa thong tin','cty xd so 6','may-08-1994'); 
insert into  cgtrinh values 
( 3       ,'hoi cho nong nghiep','bai cat','vinh long',   1000        ,'so t mai du lich','phong dich vu so xd','jun-10-1994'); 
insert into  cgtrinh values 
( 4       ,'truong mg mang non','48 cm thang 8','can tho',   30          ,'so giao duc','le van son','jun-10-1994'); 
insert into  cgtrinh values 
( 5       ,'khoa trong trot dhct','khu ii dhct','can tho',   3000        ,'dai hoc can tho','le van son','jun-10-1994'); 
insert into  cgtrinh values 
( 6       ,'van phong bitis','25 phan dinh phung','ha noi',   40          ,'cty bitis','le van son','oct-05-1994'); 
insert into  cgtrinh values 
( 7       ,'nha rieng 1','124/5 nguyen trai','tp hcm',   65          ,'nguyen thanh ha','phong dich vu so xd','nov-15-1994'); 
insert into  cgtrinh values 
( 8       ,'nha rieng 2','76 chau van liem','ha noi',   100         ,'phan thanh liem','tran khai hoan','sep-06-1994'); 

insert into  thamgia values ('nguyen thi suu',   2       ,'may-08-1994',   20          );
insert into  thamgia values ('nguyen thi suu',   4       ,'sep-07-1994',   20          );
insert into  thamgia values ('nguyen thi suu',   1       ,'dec-15-1994',   5           );


insert into  thamgia values  ('nguyen thi suu', 3, TO_DATE('1994-11-11 00:00:00', 'YYYY-MM-DD HH24:MI:SS'), 10);
insert into  thamgia values ('nguyen thi suu', 5, TO_DATE('1994-07-08 00:00:00', 'YYYY-MM-DD HH24:MI:SS'), 12);
insert into  thamgia values('nguyen thi suu', 6, TO_DATE('1994-10-21 00:00:00', 'YYYY-MM-DD HH24:MI:SS'), 5);
insert into  thamgia values ('nguyen thi suu', 7, TO_DATE('1994-07-10 00:00:00', 'YYYY-MM-DD HH24:MI:SS'), 4);
insert into  thamgia values ('nguyen thi suu', 8, TO_DATE('1994-08-24 00:00:00', 'YYYY-MM-DD HH24:MI:SS'), 7);

insert into  thamgia values ('le manh quoc',   1       ,'dec-18-1994',   6           );
insert into  thamgia values ('vo van chin',   2       ,'may-10-1994',   10          );
insert into  thamgia values ('le quyet thang',   2       ,'may-12-1994',   5           );
insert into  thamgia values ('nguyen hong van',   1       ,'dec-16-1994',   7           );
insert into  thamgia values ('nguyen hong van',   4       ,'sep-14-1994',   7           );
insert into  thamgia values ('dang van son',   3       ,'jun-10-1994',   18          );
insert into  thamgia values ('vo van chin',   3       ,'jun-10-1994',   10          );



insert into  thietke values ('le thanh tung',   1       ,    25          );
insert into  thietke values ('le kim dung',   5       ,    30          );
insert into  thietke values ('truong minh thai',   8       ,    18          );
insert into  thietke values ('le kim dung',   6       ,    40          );
insert into  thietke values ('nguyen anh thu',   3       ,    12          );
insert into  thietke values ('le thanh tung',   7       ,    10          );
insert into  thietke values ('nguyen song do quyen',   2       ,    6           );
insert into  thietke values ('truong minh thai',   6       ,    27          );
insert into  thietke values ('le kim dung',   4       ,    20          );
insert into  thietke values ('truong minh thai',   1       ,    12          );

--1. Tìm s? thông th??ng gi?a các b?ng trong CSDL
--2. M? các b?ng d? li?u ?? xem ki?u d? li?u c?a t?ng tr??ng và quan sát d? li?u c?a t?ng b?ng
SELECT * FROM KTRUCSU;
SELECT * FROM CHUTHAU;
SELECT * FROM CHUNHAN;
SELECT * FROM CONGNHAN;
SELECT * FROM CGTRINH;
SELECT * FROM THAMGIA;
SELECT * FROM THIETKE;
--3. Hãy cho bi?t thông tin v? các ki?n trúc s? có h? là Lê và sinh n?m 1956
select * from ktrucsu where lower(hoten_kts) like 'le%' and nams_kts = 1956;
--4. Hãy cho bi?t tên các công trình b?t ??u trong kho?ng 1/9/1994 ??n 20/10/1994
select ten_ctr from cgtrinh where ngay_bd between 'sep-01-1994' and 'oct-20-1994';
--5. Hãy cho bi?t tên và ??a ch? các công trình do ch? th?u ‘công ty xây d?ng s? 6’ thi công (chú ý: xem d? li?u ?? l?y ?úng tên công ty xây d?ng s? 6)
select ten_ctr, diachi_ctr from cgtrinh where ten_thau = 'cty xd so 6';
--6. Tìm tên và ??a ch? liên l?c c?a các ch? th?u thi công công trình ? C?n Th? do ki?n trúc s? Lê Kim Dung thi?t k?
select chuthau.ten_thau, chuthau.dchi_thau from chuthau join cgtrinh on chuthau.ten_thau = cgtrinh.ten_thau
                                                        join thietke on cgtrinh.stt_ctr = thietke.stt_ctr
                                            where cgtrinh.tinh_thanh = 'can tho' and thietke.hoten_kts = 'le kim dung';
--7. Hãy cho bi?t n?i t?t nghi?p c?a các ki?n trúc s? ?ã thi?t k? công trình Khách s?n qu?c t? ? C?n Th?
select ktrucsu.noi_tn from ktrucsu join thietke on ktrucsu.hoten_kts = thietke.hoten_kts
                                join cgtrinh on thietke.stt_ctr = cgtrinh.stt_ctr
                                where cgtrinh.ten_ctr = 'khach san quoc te' and cgtrinh.tinh_thanh = 'can tho';
--8. Cho bi?t h? tên, n?m sinh và n?m vào ngh? c?a các công nhân có chuyên môn hàn ho?c ?i?n ?ã tham gia các công trình mà ch? th?u Lê V?n S?n ?ã trúng th?u
select congnhan.hoten_cn, congnhan.nams_cn, congnhan.nam_vao_n from congnhan
                        join thamgia on congnhan.hoten_cn = thamgia.hoten_cn
                        join cgtrinh on thamgia.stt_ctr = cgtrinh.stt_ctr
                where congnhan.ch_mon in ('han','dien') and cgtrinh.ten_thau = 'le van son';
--9. Nh?ng công nhân nào ?ã b?t ??u tham gia sông trình Khách s?n Qu?c t? ? C?n Th? trong giai ?o?n t? ngày 15/12/1994 ??n 31/12/1994
select thamgia.hoten_cn from  thamgia 
                        join cgtrinh on thamgia.stt_ctr = cgtrinh.stt_ctr
                where cgtrinh.ten_ctr = 'khach san quoc te' and cgtrinh.tinh_thanh = 'can tho' 
                        and thamgia.ngay_tgia between  '12-15-1994' and '12-31-1994';
--10. Cho bi?t h? tên và n?m sinh c?a các ki?n trúc s? ?ã t?t nghi?p ? TP HCM và ?ã thi?t k? ít nh?t m?t công trình có kinh phí ??u t? trên 400 tri?u ??ng
select ktrucsu.hoten_kts, ktrucsu.nams_kts from ktrucsu
                    join thietke on ktrucsu.hoten_kts = thietke.hoten_kts
                    join cgtrinh on thietke.stt_ctr = cgtrinh.stt_ctr
            where ktrucsu.noi_tn = 'tp hcm' and cgtrinh.kinh_phi > 400;

--11. Tìm h? tên và chuyên môn c?a các công nhân tham gia các công trình do ki?n trúc s? Lê Thanh Tùng thi?t k?
select congnhan.hoten_cn, congnhan.ch_mon from congnhan
                        join thamgia on congnhan.hoten_cn = thamgia.hoten_cn
                        join thietke on thamgia.stt_ctr = thietke.stt_ctr
                where thietke.hoten_kts = 'le thanh tung';
--12. Cho bi?t tên công trình có kinh phí cao nh?t
select ten_ctr from cgtrinh
        where kinh_phi = (select max(kinh_phi) from cgtrinh);
--13. Cho bi?t h? tên ki?n trúc s? tr? tu?i nh?t
select hoten_kts from ktrucsu
        where nams_kts = (select max(nams_kts) from ktrucsu);                       

--14. Tìm t?ng kinh phí c?a các công trình theo t?ng ch? th?u
select ten_thau, sum(kinh_phi) tong_kinh_phi
    from cgtrinh group by ten_thau;                             

--15. Tìm tên và ??a ch? nh?ng ch? th?u ?ã trúng th?u công trình có kinh phí th?p nh?t
select chuthau.ten_thau, chuthau.dchi_thau from chuthau
    join cgtrinh on chuthau.ten_thau = cgtrinh.ten_thau
    where cgtrinh.kinh_phi = (select min(kinh_phi) from cgtrinh);
--16. Cho bi?t h? tên các ki?n trúc s? có t?ng thù lao thi?t k? các công trình l?n h?n 25 tri?u
select * from
(select hoten_kts, sum(thu_lao) tong_thu_lao
    from thietke
    group by hoten_kts )
    where tong_thu_lao>25;

--17. Cho bi?t s? l??ng các ki?n trúc s? có t?ng thù lao thi?t k? các công trình l?n h?n 25 tri?u CSDL Khoa HTTT – Tr??ng CNTT & TT – ?HCT 2
select count(*) tong_kts from
(select hoten_kts, sum(thu_lao) tong_thu_lao
    from thietke
    group by hoten_kts )
    where tong_thu_lao>25;
--18. Tính s? công trình mà m?i ki?n trúc s? ?ã thi?t k?
select hoten_kts, count(stt_ctr) so_ct from thietke group by hoten_kts;
--19. Tính t?ng s? công nhân ?ã tham gia m?i công trình
select cgtrinh.stt_ctr, cgtrinh.ten_ctr, count(thamgia.hoten_cn) tong_cn
        from cgtrinh join thamgia on cgtrinh.stt_ctr = thamgia.stt_ctr
        group by cgtrinh.stt_ctr, cgtrinh.ten_ctr;

--20. Tìm tên và ??a ch? công trình có t?ng s? công nhân tham gia nhi?u nh?t

select * from

(select cgtrinh.ten_ctr,cgtrinh.diachi_ctr, count(thamgia.hoten_cn) so_cn
            from cgtrinh join thamgia on cgtrinh.stt_ctr = thamgia.stt_ctr
            group by cgtrinh.stt_ctr, cgtrinh.ten_ctr, cgtrinh.diachi_ctr)
            
        where so_cn >=all (select count(hoten_cn)from thamgia group by stt_ctr);            

--21. Cho bi?t tên các thành ph? và kinh phí trung bình c?a các công trình c?a t?ng thành ph? t??ng ?ng
select tinh_thanh, avg(kinh_phi) tb_kinh_phi from cgtrinh group by tinh_thanh;
--PHÀN CÓ H??NG D?N
--22. Cho bi?t tên và ??a ch? c?a các công trình mà công nhân Nguy?n H?ng Vân ?ang tham gia vào ngày 18/12/1994

--23. Cho bi?t h? tên ki?n trúc s? v?a thi?t k? các công trình do Phòng d?ch v? S? Xây d?ng thi công, v?a thi?t k? các công trình do ch? th?u cty xây d?ng s? 6 thi công

--24. Cho bi?t h? tên các công nhân có tham gia các công trình ? C?n Th? nh?ng không tham gia công trình ? V?nh Long

--25. Cho bi?t tên c?a các ch? th?u ?ã thi công các công trình có kinh phí l?n h?n t?t c? các công trình do ch? th?u Phòng d?ch v? s? xây d?ng thi công

--26. Cho bi?t h? tên các ki?n trúc s? có thù lao thi?t k? cho m?t công trình nào ?ó d??i giá tr? trung bình thù lao thi?t k? c?a các KTS.
--27. Cho bi?t h? tên các công nhân có t?ng s? ngày tham gia vào các công trình l?n h?n t?ng s? ngày tham gia c?a công nhân Nguy?n H?ng Vân

--28. Cho bi?t h? tên công nhân có tham gia t?t c? các công trình

--29. Cho bi?t h? tên các công nhân có tham gia t?t c? các công trình mà công nhân Nguyen Hong Van ?ã tham gia

--30. Tìm các c?p tên c?a ch? th?u có trúng th?u các công trình t?i cùng m?t thành ph?

--31. Tìm các c?p tên c?a các công nhân có lamg vi?c chung v?i nhau trong ít nh?t là hai công trình






