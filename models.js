// Ideal continuous-conduction converter model.
const models=(()=>{
  function converter({vin,out,L,frequency}){
    const ratio=out/vin;
    const buck=ratio<0.9, boost=ratio>1.1;
    const mode=buck?"Buck 降压":boost?"Boost 升压":"双桥升降压";
    const duty=buck?ratio:boost?1-1/ratio:ratio/(1+ratio);
    const first=buck?[1,4]:[1,3],second=boost?[1,4]:[2,4];
    const T=1000/frequency; // microseconds
    const pos=buck?vin-out:vin,neg=boost?vin-out:-out;
    const ripple=pos*duty*T/L;
    const mean=buck?2:2/(1-duty);
    function sample(f){
      const up=f<duty;
      const on=up?first:second;
      const amp=mean+ripple*((up?f/duty:(1-f)/(1-duty))-.5);
      return {up,on,amp,volt:up?pos:neg,a:on.includes(1)?vin:0,b:on.includes(4)?out:0};
    }
    return {mode,duty,first,second,T,pos,neg,ripple,mean,sample,
      rule:buck?"D = Uₒ / Uᵢ":boost?"D = 1 − Uᵢ / Uₒ":"D = Uₒ / (Uᵢ + Uₒ)"};
  }
  return {converter};
})();
