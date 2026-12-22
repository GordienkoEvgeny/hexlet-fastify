export default async function (app, opts) {
  app.get('/', async function (req, res) {
        return res.view('index.eta');
    });

  app.get('/users', async function (req, res) {
    return res.view('users/users.eta')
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

  app.get('/users/:id/post/:postId', (req, res)=> {
    res.send(`user id = ${req.params.id}, post id = ${req.params.postId}`)
  })
}
