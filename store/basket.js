// the note box is limited to 200 characters; the server escapes the value before
// checking its length, so the stored note has to fit that limit once escaped
export const noteLimit = 200;

export const fitNote = (value) => {
  // keep the text exactly as typed (spaces, double spaces, newlines); only the
  // escaped-length cap below may truncate it. Trimming here would eat a trailing
  // space the moment it is typed, because the field is synced back from this value.
  let note = String(value || '');
  const escape = (item) => item.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
  while (note.length > 0 && escape(note).length > noteLimit) note = note.substring(0, note.length - 1);
  return escape(note).length > noteLimit ? '' : note;
};

export const mutations = {
  add(state, payload) {
    if (state.bags.filter(bag => bag.pid === payload.product.id && (bag.model === payload.model.name || bag.model === 'single')).length > 0) {
      let target = state.bags.find(bag => bag.pid === payload.product.id && (bag.model === payload.model.name || bag.model === 'single'));
      if (payload.type === "پوستر") {
        if (payload.width === target.width && payload.height === target.height) {
          target.count += Number(payload.count);
          return;
        }
      } else {
        target.count += Number(payload.count);
        return;
      }
    }
    let bag = {
      count: Number(payload.count),
      pid: payload.product.id,
      price: payload.model.price,
      name: payload.product.name,
      percent: payload.model.percent,
      width: payload.width,
      height: payload.height,
      max: payload.model.count,
      type: payload.type,
      model: payload.model.name,
      calculated: payload.model.calculated,
      photo: payload.product.photos.length === 0 ? '/content/logo.svg' : payload.product.photos[0].normal,
      note: ''
    }
    state.bags.push(bag)
  },
  remove(state, index) {
    state.bags.splice(index, 1)
  },
  increase(state, index) {
    if (parseInt(state.bags[index].count) < parseInt(state.bags[index].max)) state.bags[index].count++;
  },
  decrease(state, index) {
    if (parseInt(state.bags[index].count) < 2) return;
    state.bags[index].count--;
  },
  note(state, payload) {
    const bag = state.bags[payload.index];
    if (!bag) return;
    bag.note = fitNote(payload.value);
  },
  update(state, bags) {
    if (state.bags.length > 0) state.bags.map(cookie => bags.find(server => server.pid === cookie.pid) ? bags.find(server => server.pid === cookie.pid) : bags.push(cookie))
    state.bags = bags;
    state.bags.map(bag => {
      // server side sends count , max and percent as strings , coerce them so the store stays numeric
      bag.count = parseInt(bag.count) || 0;
      bag.max = parseInt(bag.max) || 0;
      bag.note = bag.note || '';
      bag.calculated = (bag.price - (bag.price * (bag.percent / 100))).toString()
      return bag;
    });
  },
  clear(state) {
    state.bags = [];
  },
  timer(state, time) {
    state.timer = time;
  },
};

export const state = {
  bags: [],
  timer: 0
}

export const getters = {
  bagsCount(state) {
    return state.bags.reduce((total, bag) => total + (parseInt(bag.count) || 0), 0);
  },
  totalCalculated(state) {
    let money = 0;
    state.bags.map(bag => {
      bag.width && bag.height && parseInt(bag.width) > 1 && parseInt(bag.height) > 1 ? money += (parseInt(bag.count) || 0) * (bag.calculated * (bag.width / 100 * bag.height / 100)) : money += (parseInt(bag.count) || 0) * bag.calculated
    })
    return money.toFixed();
  },
  totalPrice(state) {
    let money = 0;
    state.bags.map(bag => {
      bag.width && bag.height && parseInt(bag.width) > 1 && parseInt(bag.height) > 1 ? money += (parseInt(bag.count) || 0) * (bag.price * (bag.width / 100 * bag.height / 100)) : money += (parseInt(bag.count) || 0) * bag.price
    })
    return money.toFixed();
  }
};

export const actions = {
  async save({dispatch, state}) {
    await this.axios.post('/order', {bags: state.bags})
      .catch(() => dispatch('alerts/update', {message: 'مشکلی پیش آمده است , ما در حال رفع مشکل هستیم , لطفا صبور باشید .', type: 'error', time: 12000}, {root: true}))
  },
  add({commit, dispatch, state}, bag) {
    commit('timer', Date.now());
    commit('add', bag);
    setTimeout(function () {
      if (Date.now() > state.timer + 500) {
        dispatch('save');
      }
    }, 600);
  },
  remove({commit, dispatch}, index) {
    commit('remove', index);
    dispatch('save');
  },
  increase({commit, dispatch, state}, index) {
    commit('timer', Date.now());
    commit('increase', index);
    setTimeout(function () {
      if (Date.now() > state.timer + 500) {
        dispatch('save');
      }
    }, 600);

  },
  decrease({commit, dispatch, state}, index) {
    commit('timer', Date.now());
    commit('decrease', index);
    setTimeout(function () {
      if (Date.now() > state.timer + 500) {
        dispatch('save');
      }
    }, 600);
  },
  note({commit, dispatch, state}, payload) {
    commit('timer', Date.now());
    commit('note', payload);
    setTimeout(function () {
      if (Date.now() > state.timer + 500) {
        dispatch('save');
      }
    }, 600);
  },
  clear({commit}) {
    commit('clear');
  }
};


export default {
  namespaced: true,
  state,
  actions,
  getters,
  mutations
}
