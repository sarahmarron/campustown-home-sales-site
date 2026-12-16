"""Independent pandas cross-check of the report and alternate control settings."""
from pathlib import Path
import pandas as pd

d = pd.read_csv(Path(__file__).parents[1]/'data/college_town_home_sales.csv',
                dtype=dict.fromkeys(['zipcode','county_fips','parcel_number'],str))
assert d.listing_id.is_unique
d.city = d.city + ', ' + d.state
d['days'] = (pd.to_datetime(d.contract_date)-pd.to_datetime(d.list_date)).dt.days
d['year'] = pd.to_datetime(d.sale_date).dt.year
s = d[d.sale_price.between(10000,5000000)]
a = d.groupby('city').sale_price
b = s.groupby('city').sale_price
print(pd.DataFrame({'Q1':b.median(),'Q2 mean':a.mean(),'median':a.median(),
 'gap':100*(a.mean()/a.median()-1),'Q3':a.mean().rank(ascending=False)-b.mean().rank(ascending=False)}))
annual = s.groupby(['university','year']).sale_price.median().unstack()
t = s[(s.tax_annual_amount>0)&(s.tax_annual_amount<s.sale_price/10)].groupby('university')
print(pd.DataFrame({'Q4':100*(annual[2025]/annual[2024]-1),
 'Q5':s.groupby('university').days.median(),'Q6':100*t.tax_annual_amount.sum()/t.sale_price.sum()}).to_string())
for beds,low,year,budget in [(3,200000,2025,400000),(4,400000,2024,8000000)]:
    m = s[s.beds==beds].groupby('city').sale_price.median()
    n = s[s.sale_price.between(low,400000)].groupby('city').days.median()
    c = d[(d.city=='Champaign, IL')&(d.year==year)].sale_date.str[5:7].value_counts()
    r = s[(s.university=='Purdue University')&(s.beds>=2)&(s.sale_price<=budget)]
    print(m[m==m.min()],n[n==n.min()],c[c==c.max()],len(r),r.miles_to_campus.median())
