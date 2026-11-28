/** ارسال کاربر به درگاه پرداخت شاپرک */
export function submitToGateway(reference, mobile) {
  const form = document.createElement("form");
  const input = document.createElement("input");
  input.value = reference;
  input.name = "RefId";
  input.type = 'text'
  form.method = "POST";
  form.action = "https://bpm.shaparak.ir/pgwchannel/startpay.mellat";
  form.appendChild(input);
  if (mobile) {
    const phone = document.createElement("input");
    phone.value = mobile;
    phone.name = "MobileNo";
    phone.type = 'text'
    form.appendChild(phone);
  }
  document.body.appendChild(form);
  form.submit();
}

export default {submitToGateway}
