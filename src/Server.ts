import Cors from 'cors';
import Express, { Application } from 'express';
import SwaggerUI from 'swagger-ui-express';
import DataSource from './config/DataSource';
import EnvConfig from './config/EnvConfig';
import Routes from './controllers/Routes';
import SwaggerGenerateHelper from './helpers/SwaggerGenerateHelper';

export default class Server {
    private readonly express: Application = Express();

    public start(port?: string|number): Server {
        const resolvedPort = Number(port ?? process.env.PORT ?? process.env.SERVER_PORT ?? 3333);
        const host = '0.0.0.0';
        this.express.set('port', resolvedPort);
        this.express.listen(resolvedPort, host, () => {
            console.log(`server running on port ${resolvedPort}.`);
        });

        return this;
    }

    public configEnv(): Server {
        new EnvConfig().configEnv();
        return this;
    }

    public configMiddlewares(): Server {
        /* Preparing middleware to parse different data formats */
        this.express.use(Express.json());
        this.express.use(Express.urlencoded({ extended: true }));
        /* Setup CORS, adding this options to all response headers. */
        this.express.use(Cors());

        return this;
    }

    public configDatabase(): Server {
        DataSource.initialize().then(() => console.log('DB Connect')).catch(console.error);
        return this;
    }

    public createRoutes(): Server {
        const routes = new Routes();
        this.express.use(routes.getRouter());

        const docs = new SwaggerGenerateHelper().getBaseSwagger(routes.getDocs());
        this.express.use('/docs', SwaggerUI.serve, SwaggerUI.setup(docs));

        return this;
    }
}
