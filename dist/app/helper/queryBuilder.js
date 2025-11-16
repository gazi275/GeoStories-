"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamicQueryBuilder = void 0;
const dynamicQueryBuilder = (_a) => __awaiter(void 0, [_a], void 0, function* ({ model, query, searchableFields = [], forcedFilters = {}, includes = {}, }) {
    const { page = 1, limit = 10, search, sortBy = "createdAt", order = "desc" } = query, filters = __rest(query, ["page", "limit", "search", "sortBy", "order"]);
    const numericLimit = parseInt(limit, 10);
    const numericPage = parseInt(page, 10);
    const skip = (numericPage - 1) * numericLimit;
    const searchCondition = search && searchableFields.length > 0
        ? {
            OR: searchableFields.map((field) => {
                const keys = field.includes(".") ? field.split(".") : [field];
                const value = {
                    contains: search,
                    mode: "insensitive",
                };
                // @ts-ignore
                return keys.reduceRight((acc, key) => ({ [key]: acc }), value);
            }),
        }
        : {};
    const restFilters = __rest(filters, []);
    const relationFilter = [];
    // if any relation filters are present then have to add manually (Applicable if includes the relations)
    // if (sportName)
    //   relationFilter.push(
    //     {
    //       AthleteInfo: { sportName: { equals: sportName, mode: "insensitive" } },
    //     },
    //     { ClubInfo: { sportName: { equals: sportName, mode: "insensitive" } } }
    //   );
    const filterConditions = Object.assign(Object.assign({}, restFilters), forcedFilters);
    const where = Object.assign(Object.assign(Object.assign({}, searchCondition), filterConditions), (relationFilter.length > 0 ? { OR: relationFilter } : {}));
    const [data, total] = yield Promise.all([
        model.findMany({
            where,
            skip,
            take: numericLimit,
            orderBy: {
                [sortBy]: order,
            },
            include: includes || {}, // 👈 include relations if specified
        }),
        model.count({ where }),
    ]);
    const totalPages = Math.ceil(total / numericLimit);
    return {
        meta: {
            currentPage: numericPage,
            totalPages,
            totalItems: total,
            perPage: numericLimit,
        },
        data,
    };
});
exports.dynamicQueryBuilder = dynamicQueryBuilder;
