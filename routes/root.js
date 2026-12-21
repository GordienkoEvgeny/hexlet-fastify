export default async function (app, opts) {
  app.get('/users', async function (req, res) {
    res.send('GET users')
  })

  app.post('/users', async function (req, res) {
    res.send('POST users')
  })

  app.get('/hello', (req, res) => {
    const userName = req.query.name

    if(!userName) {
        res.send('Hello world')
    } else {
        res.send(`Hello ${userName} !`)
    }
  })
}
