class Day {
  #entry = {
    id: '',
    djsDate: null,
    dateFormat: '',
    weekday: '',
    config: {},
    djsStartTime: null,
    djsEndTime: null,
    meetings: [],
    tasks: [],
    entries: [],
    weekCount: 0
  }

  constructor (dayData) {
    const self = this
    this.#entry = Object.assign({}, this.#entry, dayData)

    return new Proxy(this, {
      get(target, prop) {
        if (prop in target) {
          const value = target[prop]
          return typeof value === 'function' ? value.bind(self) : value
        }
        return target.#entry[prop]
      }
    })
  }

  get () {
    return Object.assign({}, this.#entry)
  }

  addMeetings(meetings) {
    return this.#addEntries(meetings, 'meetings')
  }

  addTasks(tasks) {
    return this.#addEntries(tasks, 'tasks')
  }

  #addEntries (entries, type) {
    if (entries == null) {
      return false
    }

    if (Array.isArray(entries) && entries.length > 0) {
      this.#entry[type] = this.#entry[type].concat(entries)
    } else if (typeof entries === 'object' && !Array.isArray(entries)) {
      this.#entry[type].push(entries)
    }

    this.#updateEntries()

    return true
  }

  #updateEntries () {
    this.#entry.entries = this.#entry.meetings.concat(this.#entry.tasks)
  }
}

export default Day