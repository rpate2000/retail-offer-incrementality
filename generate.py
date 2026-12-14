"""Generate paired store-cluster x day x SKU margin observations and demo cube."""
import argparse,json,random,csv
from array import array
from pathlib import Path

SEED=83492
PAIRS,DAYS,SKUS=72,120,720

def build(path=None):
    rng=random.Random(SEED); cube=[]; rows=0; sums=[0,0,0]; pairs=[]
    handle=open(path,'w',newline='') if path else None
    writer=csv.writer(handle) if handle else None
    if writer: writer.writerow(['pair','physical_cluster','day','sku','assigned_offer','units','redeemed_units','net_contribution_cents'])
    for p in range(PAIRS):
        assigned=rng.randrange(2)
        market=p%3
        overlap=p%5<2
        impact=(-2,-1,0,1,1,2,2,3,4)[rng.randrange(9)]
        baseline=rng.randrange(14,29)
        biases=[rng.randrange(-2,3),rng.randrange(-2,3)]
        skus=[(rng.randrange(-5,6),rng.randrange(95,480),rng.randrange(25,70)) for s in range(SKUS)]
        pair=array('i',[0])*(DAYS*2*3*3)
        for d in range(DAYS):
            live=d>=60
            weekly=(d%7)-3
            common=rng.randrange(-3,4)+(d//22)
            for side in range(2):
                arm=int(side==assigned)
                noise=rng.randrange(-2,3)
                off=(d*2+arm)*9
                for s,(taste,margin,discount) in enumerate(skus):
                    cat=s%3
                    uptake=live and arm and (s+d+p)%5<2
                    push=(impact+(cat==1)-(cat==2)) if live and arm else int(live and overlap and (s+p)%3==0)
                    units=max(0,baseline+taste+weekly+common+biases[side]+noise+push+((s*19+d*13+side*7+p)%9)-4)
                    redeemed=(2+(s+d)%7) if uptake else 0
                    redeemed=min(units,redeemed)
                    net=units*margin-redeemed*discount
                    k=off+cat*3
                    pair[k]+=net;pair[k+1]+=units;pair[k+2]+=redeemed
                    rows+=1;sums[0]+=net;sums[1]+=units;sums[2]+=redeemed
                    if writer: writer.writerow((p,side,d,s,arm,units,redeemed,net))
        pairs.append(dict(id=p+1,market=market,overlap=overlap,assigned=assigned))
        cube.append(list(pair))
    if handle: handle.close()
    observed=[sum(sum(x[i::3]) for x in cube) for i in range(3)]
    assert observed==sums and rows==PAIRS*DAYS*SKUS*2 and rows>=6_000_000
    assert len({x['assigned'] for x in pairs})==2 and all(x[i]==0 for x in cube for i in range(2,60*18,3))
    return dict(seed=SEED,days=DAYS,skus=SKUS,pairs=pairs,cube=cube,rows=rows,totals=sums)

if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--raw',help='Optional full CSV path (large)'); a.add_argument('--out',default='data.js')
    args=a.parse_args(); result=build(args.raw)
    Path(args.out).write_text('globalThis.STUDY='+json.dumps(result,separators=(',',':'))+';\n')
    print({k:result[k] for k in ('seed','rows','totals')})
