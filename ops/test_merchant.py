import unittest
from merchant import candidates,match,clock,datetime

class Test(unittest.TestCase):
 def test_prices(self):
    now=datetime(2026,12,20,10,tzinfo=clock)
    url="https://www.dwyn.ro/example/"
    row={"links":[["Dwyn",url]],"id":"p"}
    index=candidates([row])
    offer=dict(link=url,advertiser_id=7,price_vat="29.99",last_update="2026-12-20 09:00:00")
    self.assertEqual(match(offer,"7","Dwyn",index,now)["price"],29.99)
    for change in [dict(last_update="2026-12-19 10:00:00"),dict(last_update="2026-12-21 01:00:00"),dict(price_discounted=1),dict(link=url+"wrong"),dict(price_vat="NaN")]:
        self.assertIsNone(match(dict(offer,**change),"7","Dwyn",index,now))
    self.assertIsNone(match(offer,"7","Dwyn",candidates([row,row]),now))
    with self.assertRaises(ValueError):match(offer,"8","Dwyn",index,now)

if __name__=="__main__":unittest.main()
