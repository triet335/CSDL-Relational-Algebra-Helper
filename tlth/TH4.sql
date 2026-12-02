--23
SELECT HOTEN_KTS
FROM CGTRINH C JOIN THIETKE T ON C.STT_CTR=T.STT_CTR
WHERE TEN_THAU='phong dich vu so xd'
intersect -- minus
SELECT HOTEN_KTS
FROM CGTRINH C JOIN THIETKE T ON C.STT_CTR=T.STT_CTR
WHERE TEN_THAU='cty xd so 6';

--23
SELECT HOTEN_KTS
FROM CGTRINH C JOIN THIETKE T ON C.STT_CTR=T.STT_CTR
WHERE TEN_THAU='phong dich vu so xd' 
    and hoten_kts IN -- not in
    (SELECT HOTEN_KTS
    FROM CGTRINH C JOIN THIETKE T ON C.STT_CTR=T.STT_CTR
    WHERE TEN_THAU='cty xd so 6');
--24
--25
select ten_thau 
from cgtrinh
where kinh_phi > all
    (select kinh_phi 
    FROM CGTRINH 
    WHERE TEN_THAU='phong dich vu so xd') 
    
select ten_thau 
from cgtrinh
where kinh_phi > 
    (select MAX(kinh_phi) 
    FROM CGTRINH 
    WHERE TEN_THAU='phong dich vu so xd') 
--26
--27
SELECT hoten_cn, sum(so_ngay)
FROM THAMGIA
group by hoten_cn having sum(so_ngay)>
    (SELECT SUM(SO_NGAY)
    FROM THAMGIA
    WHERE HOTEN_CN='nguyen hong van');
-- 28

select hoten_cn
from congnhan x
where not exists
    (select stt_ctr
    from cgtrinh
    
    minus
    
    select stt_ctr
    from thamgia t
    where t.hoten_cn=x.hoten_cn)

select hoten_cn, count(distinct stt_ctr)
from thamgia
group by hoten_cn having count(distinct stt_ctr) =(select count(*) from cgtrinh)
--30
select c1.ten_thau, c2.ten_thau
from cgtrinh c1 join cgtrinh c2 on c1.tinh_thanh=c2.tinh_thanh
where c1.ten_thau > c2.ten_thau
group by c1.ten_thau, c2.ten_thau having count(*)>1
