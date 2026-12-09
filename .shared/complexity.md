# complexity

How hard a change is to get right, which is how likely it is to come back from its checks. This is not its size. A long change that applies one helper at many call sites can be simple; a short change to how work is admitted, stored or ordered can be hard.

- `plain`: one obvious change and nothing to decide. Someone reading only the change would catch a wrong version of it.
- `ordinary`: the usual work, inside one part. It takes judgment about where and how, and the code that calls it does not notice the choice.
- `involved`: a wrong version would not be caught by reading the change, because it reaches across parts that must agree. Any one of these makes it involved:
  - it changes a contract other code implements or consumes: a stored shape, a public API or CLI output, a schema, a plugin or provider interface, the workflow language;
  - one fact it adds or changes is read in several places, which must all keep agreeing: several consumers, two places that decide the same thing, a list kept in step with another;
  - it crosses areas: the change has to land in more than one package or layer at once to work;
  - it touches shared state, ordering, concurrency, lifecycle or security;
  - it holds a decision a maintainer would want to make.

When you are between two steps, take the higher one. Calling a change plain says nothing is hidden in it; say it only when you can see the whole change and why it is enough.
