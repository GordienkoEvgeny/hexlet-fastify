import formbody from '@fastify/formbody';
import * as yup from 'yup';

// Единая карта маршрутов приложения
const routes = {
  rootPath: () => '/',
  usersPath: () => '/users',
  newUserPath: () => '/users/new',
  userPostPath: (id, postId) => `/users/${id}/post/${postId}`,
  helloPath: () => '/hello',
  testPath: (id) => `/test/${id}`,
  coursesPath: () => '/courses',
};

const state = {
  users: [],
  courses: [
    { id: 1, title: 'JS: Основы программирования', description: 'Базовый курс по JavaScript' },
    { id: 2, title: 'Node.js: Веб-разработка', description: 'Создание серверов на Fastify' },
    { id: 3, title: 'HTML и CSS: Вёрстка', description: 'Адаптивная вёрстка сайтов' },
  ],
};

const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

const isSameOrigin = (req) => {
  const site = req.headers['sec-fetch-site'];

  if (site !== undefined) {
    return site === 'same-origin' || site === 'none';
  }

  const { origin } = req.headers;

  if (origin === undefined) {
    return true;
  }

  return URL.canParse(origin) && new URL(origin).host === req.headers.host;
};

const escapeHtml = (str) => String(str)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

export default async function (app, opts) {
  await app.register(formbody);

  app.addHook('onRequest', async (req, res) => {
    if (safeMethods.includes(req.method) || isSameOrigin(req)) {
      return;
    }

    return res.code(403).send('Cross-site request is not allowed');
  });

  app.get(routes.rootPath(), async function (req, res) {
    return res.view('index.eta', { routes });
  });

  app.get(routes.usersPath(), async function (req, res) {
    return res.view('users/users.eta', { users: state.users, routes });
  });

  app.get(routes.newUserPath(), async function (req, res) {
    return res.view('users/new.eta', { routes });
  });

  app.post(
    routes.usersPath(),
    {
      attachValidation: true,
      schema: {
        body: yup.object({
          name: yup.string().min(2, 'Имя должно быть не меньше двух символов'),
          email: yup.string().email('Некорректный email'),
          password: yup.string().min(5, 'Пароль должен быть не меньше 5 символов'),
          passwordConfirmation: yup.string().min(5),
        }),
      },
      validatorCompiler: ({ schema }) => (data) => {
        if (data.password !== data.passwordConfirmation) {
          return {
            error: new Error('Password confirmation is not equal the password'),
          };
        }
        try {
          const result = schema.validateSync(data);
          return { value: result };
        } catch (e) {
          return { error: e };
        }
      },
    },
    (req, res) => {
      const { name, email, password, passwordConfirmation } = req.body;

      if (req.validationError) {
        const data = {
          name,
          email,
          password,
          passwordConfirmation,
          error: req.validationError,
          routes,
        };

        return res.view('users/new.eta', data);
      }

      const user = {
        id: String(Date.now()),
        name,
        email,
        password,
      };

      state.users.push(user);

      return res.redirect(routes.usersPath());
    },
  );

  app.get(routes.helloPath(), (req, res) => {
    const userName = req.query.name;

    if (!userName) {
      return res.send('Hello world');
    }
    return res.send(`Hello ${userName} !`);
  });

  // Для регистрации маршрута в Fastify передаём строковые плейсхолдеры ':id' и ':postId'
  app.get(routes.userPostPath(':id', ':postId'), (req, res) => {
    return res.send(`user id = ${req.params.id}, post id = ${req.params.postId}`);
  });

  app.get(routes.testPath(':id'), (req, res) => {
    res.type('text/html');
    return res.send(`<h1>${escapeHtml(req.params.id)}</h1>`);
  });

  app.get(routes.coursesPath(), (req, res) => {
    const { term } = req.query;

    const courses = term
      ? state.courses.filter((course) =>
          course.title.toLowerCase().includes(term.toLowerCase())
        )
      : state.courses;

    const data = { term, courses, routes };

    return res.view('cources/cources.eta', data);
  });
}
